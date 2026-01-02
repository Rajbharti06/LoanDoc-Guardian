# LoanDoc Guardian 🛡️

**AI-Powered Risk Intelligence for Syndicated Loan Documentation**

---

## Table of Contents

- Overview
- Demo Narrative
- Quick Start
- Usage Guide
- Document Preview Mode
- Architecture
- Features
- Technology Stack
- Project Structure
- Testing
- Troubleshooting
- API Documentation
- Commercial Information
- Judging Criteria Alignment
- Privacy & Security
- Contributing
- License
- Acknowledgments

---

## 💡 Overview

LoanDoc Guardian is a desktop application designed for banks and financial institutions to mitigate legal and operational risks in syndicated loan documentation. It uses AI to automatically analyze loan agreements (PDF/DOCX), extract critical clauses, detect inconsistencies, and generate a clear Risk Snapshot for decision-makers.

### Demo Narrative

LoanDoc Guardian doesn’t try to replace lawyers. It reduces documentation risk before humans spend time reviewing.

### The Problem

- Loan documents are massive (300-800 pages)
- Manual review is slow, expensive, and error-prone
- A single missed clause can cost millions
- Banks need faster, more reliable risk assessment

### The Solution

LoanDoc Guardian provides:
- **Automated Clause Extraction**: Identifies financial covenants, events of default, repayment terms, and more
- **Consistency Checks**: Detects missing clauses, definition mismatches, and cross-reference errors
- **Risk Snapshot**: A 1-page executive summary with compliance score and prioritized risks
- **Banker-Friendly Interface**: Clean, professional UI designed for financial professionals

### Banker-Credibility Defaults

- No score without document validation (eligibility gate must pass)
- Compliance Score hard-capped at 98 by design
- Residual interpretive risk statement always displayed
- Every risk includes a confidence indicator (High/Medium/Low)
- Clear disclaimer: This tool provides documentation risk indicators, not legal advice

### Links

- Repository: https://github.com/Rajbharti06/LoanDoc-Guardian
- Issues: https://github.com/Rajbharti06/LoanDoc-Guardian/issues
- Owner: Raj Bharti — https://rajbharti.in

---

## 🚀 Quick Start

### Repository

- GitHub: https://github.com/Rajbharti06/LoanDoc-Guardian

### Prerequisites

- **Python 3.11+** (for backend)
- **Node.js 18+** (for frontend)
- **npm** or **yarn**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Rajbharti06/LoanDoc-Guardian.git
   cd LoanDoc-Guardian
   ```

2. **Set up the Backend**

   ```bash
   cd backend
   
   # Create virtual environment (Windows)
   python -m venv venv
   venv\Scripts\activate
   
   # Create virtual environment (Mac/Linux)
   python3 -m venv venv
   source venv/bin/activate
   
   # Install dependencies
   pip install -r requirements.txt
   ```

3. **Set up the Frontend**

   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server**

   ```bash
   cd backend
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Mac/Linux
   
   uvicorn main:app --reload --port 8000
   ```

   The API will be available at `http://localhost:8000`

2. **Start the Frontend**

   ```bash
   cd frontend
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173` (or the port Vite assigns)

3. **Open in Browser**

   Navigate to the frontend URL (typically `http://localhost:5173`)

---

## 📖 Usage Guide

### Analyzing a Document

1. **Upload Document**
   - Drag and drop a PDF or DOCX file into the upload zone
   - Or click to browse and select a file
   - Supported formats: `.pdf`, `.docx`, `.doc`

2. **Analyze**
   - Click "Analyze Document" button
   - Wait for processing (typically 10-30 seconds)

3. **Review Results**
   - View the **Compliance Score** (0-100%)
   - Review **Risk Findings** organized by severity (High/Medium/Low)
   - Explore **Extracted Clauses** with summaries and locations

4. **Export Report**
   - Click "Export Risk Snapshot" to download a JSON report
   - Share with your team or legal counsel

### Sample Analysis

Click "View Sample Analysis" to see a demo without uploading a document.

---

## 🖥️ Document Preview Mode

- Full PDF render inside the app with scrolling and zoom
- Toggle highlight layers:
  - Detected Clauses
  - High-Risk Issues
  - Medium-Risk Issues
- Highlighting rules:
  - Clauses: exact paragraph highlight with tooltip (type, summary)
  - Risks: specific reference highlight with tooltip (issue, impact, confidence)
- Confidence Legend visible in UI with High / Medium / Low badges
- Implementation references: [App.tsx](file:///c:/Learnings/REAL%20PROJECTS/LoanDoc%20Guardian/frontend/src/App.tsx), [DocumentViewer.tsx](file:///c:/Learnings/REAL%20PROJECTS/LoanDoc%20Guardian/frontend/src/components/DocumentViewer.tsx)

---

## 🏗️ Architecture

### Backend (FastAPI)

- **Document Processing**: Extracts text from PDF/DOCX files
- **Clause Extraction**: Pattern matching and heuristics to identify key clauses
- **Risk Detection**: Consistency checks, completeness validation, cross-reference verification
- **API Endpoints**:
  - `POST /api/analyze` - Analyze uploaded document
  - `GET /api/sample` - Get sample analysis for demo
  - Swagger UI available at `/docs`

### Frontend (React + TypeScript)

- **Upload Interface**: Drag-and-drop file upload
- **Analysis Dashboard**: Real-time results display
- **Risk Snapshot**: Executive summary with compliance score
- **Professional UI**: Financial-grade design with clean typography

---

## 🎯 Features

### ✅ Core Features

- [x] PDF and DOCX document upload
- [x] Automated clause extraction (Financial Covenants, Events of Default, Repayment Terms, etc.)
- [x] Consistency and completeness checks
- [x] Risk severity classification (High/Medium/Low)
- [x] Compliance score calculation
- [x] Risk Snapshot generation
- [x] Export functionality

### 🔮 Future Enhancements

- [ ] LLM integration for advanced semantic understanding
- [ ] Market standard comparison (LMA/LSTA templates)
- [ ] Portfolio analytics across multiple documents
- [ ] Enterprise integration (LoanIQ, etc.)
- [ ] PDF report generation (not just JSON)
- [ ] Document comparison (original vs. amendments)
- [ ] User authentication and document history

---

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **pdfplumber** - PDF text extraction
- **python-docx** - Word document processing
- **Pydantic** - Data validation

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **CSS3** - Styling (financial-grade design)

---

## 📁 Project Structure

```
LoanDoc Guardian/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── venv/               # Virtual environment
├── frontend/
│   ├── src/
│   │   ├── App.tsx         # Main React component
│   │   ├── App.css         # Application styles
│   │   ├── index.css       # Global styles
│   │   └── main.tsx         # Entry point
│   ├── package.json        # Node dependencies
│   └── vite.config.ts      # Vite configuration
├── public/                 # Assets to be published (GitHub-friendly)
├── DESIGN_DOC.md           # Product design document
└── README.md               # This file
```

### Public Directory Usage

- Place non-sensitive assets (icons, static JSON samples) in `public/`
- `public/.gitkeep` ensures the folder is tracked even when empty

---

## 🧪 Testing

### Backend API Testing

```bash
# Health check
curl http://localhost:8000/health

# Sample analysis
curl http://localhost:8000/api/sample

# Analyze document (requires file)
curl -X POST http://localhost:8000/api/analyze \
  -F "file=@path/to/document.pdf"
```

---

## 🐛 Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError`  
**Solution**: Ensure virtual environment is activated and dependencies are installed

**Problem**: `Port 8000 already in use`  
**Solution**: Change port: `uvicorn main:app --reload --port 8001`

### Frontend Issues

**Problem**: `Cannot connect to API`  
**Solution**: 
- Ensure backend is running on port 8000
- Check `VITE_API_URL` in `.env` file (if using custom URL)

**Problem**: `File upload fails`  
**Solution**: Ensure file is PDF or DOCX format, and size is reasonable (< 50MB)

**Problem**: `UnknownErrorException: The API version ... does not match the Worker version ...`  
**Solution**: Ensure `pdfjs-dist` is upgraded and worker imported as `.mjs`. See [DocumentViewer.tsx](file:///c:/Learnings/REAL%20PROJECTS/LoanDoc%20Guardian/frontend/src/components/DocumentViewer.tsx).

**Problem**: Legit loan agreement flagged as Resume/CV  
**Solution**: Ensure the document has clear loan-agreement signals near the start (Borrower/Lenders/Agent defined, Events of Default section). The eligibility gate only passes documents with ≥3 signals.

---

## 📝 API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

---

## 💼 Commercial Information

### Target Users
- Banks (loan origination & operations teams)
- Legal teams
- Loan servicing agents
- Compliance officers

### Pricing Model (Conceptual)
- **Per-document**: $50-200 per analysis
- **Enterprise**: Annual licensing for banks
- **Value**: Reduces legal fees, litigation costs, and regulatory penalties

### Market Opportunity
- Every loan needs documentation review
- Every amendment needs validation
- Works across geographies
- Scalable infrastructure

---

## 🏆 Judging Criteria Alignment

- ✅ **Design**: Clean, banker-friendly, one-page output
- ✅ **Impact**: Prevents real financial & legal losses
- ✅ **Idea Quality**: Fundamental, not flashy
- ✅ **Market Opportunity**: Massive and underserved
- ✅ **Technical Execution**: Modern stack, scalable architecture
- ✅ **Credibility**: Conservative phrasing, explicit confidence levels, residual risk noted

---

## Privacy & Security

- Local-first processing: documents are analyzed on your machine
- No cloud uploads by default; API and frontend run locally
- Do not include confidential data when filing public issues
- Avoid committing secrets/keys; this repository does not store any

---

## 📄 License

This project is built for hackathon/demo purposes.

---

## 👥 Contributing

This is a hackathon project. For production use, consider:
- Adding comprehensive error handling
- Implementing proper authentication
- Enhancing AI capabilities with LLM integration
- Adding unit and integration tests
- Implementing proper logging and monitoring
- Adding PDF annotation persistence and advanced cross-reference resolution
- Submit issues and pull requests via: https://github.com/Rajbharti06/LoanDoc-Guardian
- Please follow conservative messaging and banker-safe defaults

---

## 🙏 Acknowledgments

Built for the banking and legal-tech community. Designed to make loan documentation review faster, safer, and more reliable.

---

**Built with ❤️ for bankers who deserve better tools.**
