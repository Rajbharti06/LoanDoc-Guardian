from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import tempfile
import pdfplumber
from docx import Document
import re
from datetime import datetime

app = FastAPI(title="LoanDoc Guardian API", version="2.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Data Models ---

class DocumentEligibility(BaseModel):
    is_eligible: bool
    reason: str
    signals_found: List[str]
    signals_required: int = 3

class Clause(BaseModel):
    name: str
    type: str
    summary: str
    location: str
    page: Optional[int] = None
    text_position: Optional[int] = None  # Character offset
    rect: Optional[List[float]] = None # [x0, top, x1, bottom]

class RiskFinding(BaseModel):
    severity: str  # "high", "medium", "low"
    category: str
    title: str
    description: str
    location: Optional[str] = None
    confidence: str = "medium"
    page: Optional[int] = None
    rect: Optional[List[float]] = None

class AnalysisResult(BaseModel):
    eligibility: DocumentEligibility
    compliance_score: Optional[int] = None
    clauses: List[Clause] = []
    risks: List[RiskFinding] = []
    document_metadata: Dict[str, Any]
    disclaimer: str = "This tool provides documentation risk indicators, not legal advice."

# --- Core Logic ---

def extract_text_from_pdf(file_path: str) -> tuple[str, Dict[int, str]]:
    """Extract text from PDF, returning full text and per-page text mapping."""
    full_text = ""
    page_map = {}
    try:
        with pdfplumber.open(file_path) as pdf:
            for i, page in enumerate(pdf.pages):
                page_text = page.extract_text() or ""
                page_map[i + 1] = page_text  # 1-based page index
                full_text += page_text + "\n"
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")
    return full_text, page_map

def extract_text_from_docx(file_path: str) -> tuple[str, Dict[int, str]]:
    """Extract text from DOCX."""
    try:
        doc = Document(file_path)
        full_text = "\n".join([p.text for p in doc.paragraphs])
        # DOCX doesn't have "pages" in the same way, so we map everything to page 1 for now
        page_map = {1: full_text}
        return full_text, page_map
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading DOCX: {str(e)}")

def classify_document(text: str) -> DocumentEligibility:
    """
    Step 1: Mandatory Document Type Gate.
    Checks if the document is a valid loan agreement or should be rejected.
    """
    text_lower = text.lower()
    
    # 1. Hard Rejection Logic
    # Limit search to start of document for document types to avoid false positives in body text
    header_section = text_lower[:5000] 
    
    rejection_patterns = [
        (r"letter\s+of\s+recommendation|\blor\b", "Letter of Recommendation"),
        # Tightened Resume/CV patterns to avoid matching "resume" as a verb
        (r"(?m)^\s*(resume|cv|curriculum\s+vitae)\s*$", "Resume/CV"), # Standalone header
        (r"curriculum\s+vitae", "Resume/CV"),
        (r"offer\s+letter|employment\s+offer", "Offer Letter"),
        (r"equity\s+incentive\s+plan", "Equity Incentive Plan"),
        (r"insider\s+trading\s+policy", "Insider Trading Policy"),
        (r"proxy\s+statement", "Proxy Statement"),
        (r"auditor\s+consent", "Auditor Consent"),
    ]
    
    for pattern, doc_type in rejection_patterns:
        if re.search(pattern, header_section, re.IGNORECASE):
            return DocumentEligibility(
                is_eligible=False,
                reason=f"Document identified as '{doc_type}'. LoanDoc Guardian only analyzes syndicated loan documentation.",
                signals_found=[],
                signals_required=3
            )

    # 2. Positive Signal Detection
    signals = {
        "Borrower Defined": r"borrower[^.]{0,100}(?:means|is defined as|shall mean)|the\s+borrower\s+shall",
        "Lenders Defined": r"lender[s]?[^.]{0,100}(?:means|is defined as|shall mean)|the\s+lenders\s+may",
        "Agent Defined": r"administrative\s+agent|facility\s+agent",
        "Section: Events of Default": r"events?\s+of\s+default",
        "Section: Covenants": r"covenants?|financial\s+covenants?",
        "Section: Repayment": r"repayment|maturity\s+date",
        "Section: Interest": r"interest\s+rate|margin\s+grid",
        "Defined Terms": r"defined\s+terms|capitalized\s+terms",
        "Loan Agreement Title": r"(?:credit|term\s+loan|revolving\s+credit|syndicated\s+loan|facility|loan)\s+agreement|indenture",
        "Recitals": r"whereas\b",
        "Execution Clause": r"in\s+witness\s+whereof"
    }
    
    found_signals = []
    for name, pattern in signals.items():
        if re.search(pattern, text_lower, re.IGNORECASE):
            found_signals.append(name)
            
    # 3. Decision
    if len(found_signals) >= 3:
        return DocumentEligibility(
            is_eligible=True,
            reason="Document validated as Loan/Credit Agreement.",
            signals_found=found_signals,
            signals_required=3
        )
    else:
        return DocumentEligibility(
            is_eligible=False,
            reason=f"Document does not appear to be a syndicated loan agreement. Found {len(found_signals)}/3 required signals.",
            signals_found=found_signals,
            signals_required=3
        )

def extract_clauses_smart(file_path: str, is_pdf: bool) -> List[Clause]:
    """
    Step 2 & 3: Extract clauses with PRECISE location awareness (Bounding Boxes).
    Also supports Non-Standard Covenants.
    """
    clauses = []
    
    # We use pdfplumber for precise location extraction if PDF
    if is_pdf:
        try:
            with pdfplumber.open(file_path) as pdf:
                # Helper to search pages
                def search_pages(pattern, type_name, name_map=None):
                    for i, page in enumerate(pdf.pages):
                        page_num = i + 1
                        # pdfplumber search is powerful but sometimes slow on large docs
                        # We limit to finding the first occurrence per page or just first overall?
                        # Let's find all, but deduplicate by page/type
                        matches = page.search(pattern, regex=True, case=False)
                        
                        if matches:
                            # Just take the first match on the page to avoid clutter
                            match = matches[0] 
                            # match is a dict: {'x0':.., 'top':.., 'x1':.., 'bottom':.., 'text':..}
                            
                            matched_text = match.get("text", "")
                            clause_name = name_map(matched_text) if callable(name_map) else name_map
                            
                            # Extract summary context (grab surrounding text from page raw text)
                            # This is approximate context
                            raw_text = page.extract_text() or ""
                            # Simple context find
                            idx = raw_text.lower().find(matched_text.lower())
                            summary = matched_text
                            if idx != -1:
                                start = max(0, idx - 50)
                                end = min(len(raw_text), idx + 100)
                                summary = raw_text[start:end].replace("\n", " ").strip()

                            clauses.append(Clause(
                                name=clause_name,
                                type=type_name,
                                summary=f"...{summary}...",
                                location=f"Page {page_num}",
                                page=page_num,
                                rect=[match["x0"], match["top"], match["x1"], match["bottom"]]
                            ))
                            return True # Stop after finding first instance (optional, to avoid noise)
                    return False

                # 1. Financial Covenants (Standard & Non-Standard)
                # Standard
                found_debt = search_pages(r"debt[-\s]?to[-\s]?ebitda|debt/ebitda|leverage\s+ratio", "Financial Covenant", "Debt/EBITDA Ratio")
                found_icr = search_pages(r"interest[-\s]?coverage[-\s]?ratio|icr", "Financial Covenant", "Interest Coverage Ratio")
                
                # Non-Standard (Smart Detection)
                # If we didn't find specific ones, look for the section header
                if not (found_debt or found_icr):
                    covenant_section_pattern = r"section\s+\d+[\.\d]*\s*[:\-]?\s*financial\s+covenant[s]?"
                    search_pages(covenant_section_pattern, "Financial Covenant", "Non-Standard Financial Covenant Structure")

                # 2. Events of Default
                search_pages(r"event[s]?\s+of\s+default", "Event of Default", "Events of Default")
                search_pages(r"cross[-\s]?default", "Event of Default", "Cross-Default")

                # 3. Repayment
                search_pages(r"maturity\s+date", "Repayment", "Maturity Date")
                
                # 5. Negative Covenants
                search_pages(r"negative\s+covenants?|restrictions\s+on\s+liens", "Negative Covenant", "Negative Covenants")
                
        except Exception as e:
            print(f"Error in clause extraction: {e}")
            return []
            
    else:
        # Fallback for DOCX (no bboxes)
        pass 

    return clauses

def check_risks_smart(clauses: List[Clause], full_text: str, is_eligible: bool, file_path: str = None, is_pdf: bool = False) -> List[RiskFinding]:
    """Step 4: Analyze risks with Guardrails & Schedule Sanity Check."""
    risks = []
    
    # Helper to find location of risk text in PDF
    def find_risk_location(search_text):
        if is_pdf and file_path:
             try:
                with pdfplumber.open(file_path) as pdf:
                    for i, page in enumerate(pdf.pages):
                        matches = page.search(search_text, regex=False, case=False)
                        if matches:
                            match = matches[0]
                            return {
                                "page": i + 1,
                                "rect": [match["x0"], match["top"], match["x1"], match["bottom"]]
                            }
             except:
                 pass
        return {"page": None, "rect": None}

    # 0. Always add Residual Risk (Low Severity)
    risks.append(RiskFinding(
        severity="low",
        category="Structural Risk",
        title="Residual Interpretive Risk",
        description="Complex syndicated facilities inherently contain interpretive and amendment-interaction risks not fully capturable by automated review.",
        confidence="high"
    ))

    # 1. Missing Event of Default
    if not any(c.type == "Event of Default" for c in clauses):
        risks.append(RiskFinding(
            severity="high",
            category="Missing Clause",
            title="Event of Default Not Detected",
            description="CRITICAL: No explicit 'Events of Default' section found. This renders the agreement unenforceable.",
            confidence="high"
        ))

    # 2. Definition Mismatch (Simulated logic)
    ebitda_defs = len(re.findall(r"ebitda\s+means", full_text, re.IGNORECASE))
    if ebitda_defs > 1:
        risks.append(RiskFinding(
            severity="medium",
            category="Ambiguity",
            title="Multiple EBITDA Definitions",
            description="The term 'EBITDA' is defined multiple times. Ensure consistency between main agreement and schedules.",
            confidence="medium"
        ))

    # 3. Missing Financial Covenants (Smart Check)
    # Only flag if it's a Loan Agreement AND no covenants found
    if is_eligible and not any(c.type == "Financial Covenant" for c in clauses):
        risks.append(RiskFinding(
            severity="medium",
            category="Commercial Risk",
            title="No Financial Covenants Found",
            description="No standard financial maintenance covenants (Debt/EBITDA, ICR) detected. Verify if this is a covenant-lite ('cov-lite') structure.",
            confidence="medium"
        ))
        
    # 4. Schedule & Cross-Reference Sanity Check
    # Regex to find references like "Schedule 5", "Schedule 5.1"
    # Then check if they appear in a "List of Schedules" or Table of Contents context?
    # Simplified: Find all "Schedule X" references. If "Schedule X" header doesn't exist at end, flag it.
    
    schedule_refs = set(re.findall(r"schedule\s+(\d+[\.]?\d*[a-z]?)", full_text, re.IGNORECASE))
    # Look for headers like "Schedule 5.1" at start of lines (common in exhibits)
    # We scan the last 20% of doc for Schedule Headers
    doc_end = full_text[-len(full_text)//4:] 
    
    for ref in schedule_refs:
        # Check if "Schedule {ref}" exists as a header in the end of doc
        # Header pattern: Newline + Schedule + ref
        if not re.search(rf"(?:^|\n)\s*schedule\s+{re.escape(ref)}", doc_end, re.IGNORECASE):
            # Find location of the reference in the body
            loc_info = find_risk_location(f"Schedule {ref}")
            
            risks.append(RiskFinding(
                severity="low",
                category="Missing Schedule",
                title="Ambiguous Schedule Reference",
                description=f"The document references 'Schedule {ref}', but it was not clearly found in the Schedules section. Manual confirmation recommended.",
                confidence="medium",
                page=loc_info["page"],
                rect=loc_info["rect"]
            ))
            if len(risks) > 10: break # Limit noise

    return risks

# --- API Endpoints ---

@app.get("/")
async def root():
    return {"message": "LoanDoc Guardian API v2.0 Running"}

@app.post("/api/analyze", response_model=AnalysisResult)
async def analyze_document(file: UploadFile = File(...)):
    # 1. File Handling
    if file.content_type not in ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"]:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF and DOCX supported.")
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        # 2. Text Extraction
        if file.content_type == "application/pdf":
            full_text, page_map = extract_text_from_pdf(tmp_path)
            is_pdf = True
        else:
            full_text, page_map = extract_text_from_docx(tmp_path)
            is_pdf = False
            
        if not full_text.strip():
             raise HTTPException(status_code=400, detail="Document is empty or unreadable.")

        # 3. STEP 1: Classification Gate
        eligibility = classify_document(full_text)
        
        if not eligibility.is_eligible:
            # STOP HERE if not eligible. Return result with no scores.
            return AnalysisResult(
                eligibility=eligibility,
                compliance_score=None,
                clauses=[],
                risks=[],
                document_metadata={
                    "filename": file.filename,
                    "file_type": file.content_type,
                    "document_length": len(full_text),
                    "analysis_date": datetime.now().isoformat(),
                    "page_count": len(page_map)
                }
            )

        # 4. Clause Extraction & Risk Analysis (Only if eligible)
        clauses = extract_clauses_smart(tmp_path, is_pdf)
        risks = check_risks_smart(clauses, full_text, eligibility.is_eligible, tmp_path, is_pdf)
        
        # Calculate Metadata Metrics
        # Improved Regex for Schedules/Exhibits to catch "Schedule I", "Exhibit A" etc.
        schedule_count = len(set(re.findall(r"schedule\s+(?:[\d\.]+[a-z]?|[IVX]+)", full_text, re.IGNORECASE)))
        exhibit_count = len(set(re.findall(r"exhibit\s+[A-Z0-9]+", full_text, re.IGNORECASE)))

        # Calculate Score
        # Start at 100
        raw_score = 100
        
        # Deduct for Risks
        raw_score -= (sum(10 for r in risks if r.severity == "high") + sum(5 for r in risks if r.severity == "medium") + sum(2 for r in risks if r.severity == "low"))
        
        # Hard Cap Rule: If document > 30 pages, max score is 98
        if len(page_map) > 30:
            raw_score = min(raw_score, 98)
            
        # Ensure residual risk impact (min 2% deduction if complex doc)
        if (schedule_count > 0 or exhibit_count > 0) and raw_score > 98:
             raw_score = 98

        score = max(0, raw_score)

        return AnalysisResult(
            eligibility=eligibility,
            compliance_score=score,
            clauses=clauses,
            risks=risks,
            document_metadata={
                "filename": file.filename,
                "file_type": file.content_type,
                "document_length": len(full_text),
                "analysis_date": datetime.now().isoformat(),
                "clauses_found": len(clauses),
                "risks_found": len(risks),
                "page_count": len(page_map),
                "schedules_count": schedule_count,
                "exhibits_count": exhibit_count
            }
        )

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except:
                pass

@app.get("/api/sample")
async def get_sample():
    """Updated sample response matching new schema."""
    return {
        "eligibility": {
            "is_eligible": True,
            "reason": "Valid Credit Agreement detected.",
            "signals_found": ["Borrower Defined", "Section: Events of Default", "Section: Covenants"],
            "signals_required": 3
        },
        "compliance_score": 85,
        "clauses": [
            {
                "name": "Debt/EBITDA Ratio",
                "type": "Financial Covenant",
                "summary": "Maximum Leverage Ratio shall not exceed 4.00:1.00",
                "location": "Page 42",
                "page": 42
            }
        ],
        "risks": [
             {
                "severity": "medium",
                "category": "Ambiguity",
                "title": "EBITDA Definition Mismatch",
                "description": "EBITDA is defined differently in Section 1.1 vs Schedule C.",
                "confidence": "high"
            }
        ],
        "document_metadata": {
            "filename": "Sample_Credit_Agreement_vFinal.pdf",
            "processed_at": datetime.now().isoformat()
        }
    }
