# LoanDoc Guardian 🛡️

**AI-Powered Risk Intelligence for Syndicated Loan Documentation**

LoanDoc Guardian helps banks, legal teams, and compliance professionals reduce documentation risk in large, complex loan agreements — before lawyers spend time on manual review.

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

Loan agreements are huge — hundreds of pages with complex clauses, mismatched schedules, and intertwined definitions. Missing a single clause can cost millions in legal fees or worse.

LoanDoc Guardian helps you find risks early by automatically identifying key clauses, checking consistency, and generating a clear, explainable Risk Snapshot.

This tool is not legal advice — it’s documentation risk intelligence that helps you prioritize and review more effectively.

🧠 How It Works (In Human Terms)

Validate the document
First, LoanDoc Guardian confirms whether your upload is actually a loan agreement. If it isn’t, the tool politely declines to analyze it — no bogus scores, no meaningless outputs.

Extract key clauses
It looks for things like financial covenants, events of default, repayment terms, governing law, and other risk-relevant sections.

Highlight risks
Missing schedules, mixed definitions, or ambiguous cross-references are flagged with confidence levels (High / Medium / Low).

Generate a snapshot
You get a banker-friendly dashboard with a compliance score (capped at a conservative maximum), risks, and clause summaries.

🛡️ Built-In Credibility Rules

LoanDoc Guardian is designed to feel like something a real bank would use. By default:

It refuses to score documents that aren’t valid loan agreements.

Compliance scores are strictly capped at 98 — no misleading “perfect” ratings.

Results always include a residual interpretive risk disclaimer.

Every flagged risk shows a confidence level.

A general disclaimer appears:
This tool provides documentation risk indicators, not legal advice.

### Links

- Repository: https://github.com/Rajbharti06/LoanDoc-Guardian
- Issues: https://github.com/Rajbharti06/LoanDoc-Guardian/issues
- Owner: Raj Bharti — https://rajbharti.in

---

## 📸 Screenshots

### Landing Page
![LoanDoc Guardian – Landing](./images/landing%20page.png)

### Analysis Results (Snapshot 1)
![LoanDoc Guardian – Results 1](./images/Result1.png)

### Analysis Results (Snapshot 2)
![LoanDoc Guardian – Results 2](./images/Result2.png)

---

🚀 Quick Start
Requirements

Python 3.11+ — backend

Node.js 18+ — frontend

npm or yarn

Installation
git clone https://github.com/Rajbharti06/LoanDoc-Guardian
cd LoanDoc-Guardian

Backend
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt

Frontend
cd ../frontend
npm install

Run

Start backend:

cd backend
uvicorn main:app --reload --port 8000


Start frontend:

cd frontend
npm run dev


Visit the app at the URL shown (usually http://localhost:5173).

📖 Using LoanDoc Guardian

Upload a PDF or DOCX
Drag and drop or browse to select a document.

Analyze
Hit “Analyze Document” and wait a few moments.

Review Results

Compliance score (0–98)

Risk findings (grouped by severity)

Extracted clause summaries with page pointers

Export
Download a JSON snapshot of the results to share with your team.

📑 Built-In Document Preview

LoanDoc Guardian includes an internal PDF viewer:

Scrollable, zoomable preview

Toggle highlight layers:

Detected clauses

High-risk issues

Medium-risk issues

Tooltips explain why a section was flagged and with what confidence

🏗️ Architecture (Human View)

Backend – FastAPI

Handles uploads

Processes documents

Extracts text and clauses

Applies risk logic

APIs:

POST /api/analyze — analyze upload

GET /api/sample — sample demo

Swagger UI at /docs

Frontend – React + TypeScript

Upload UI

Dashboard with results

Document viewer

✅ Features

✔ PDF/DOCX upload
✔ Clause extraction
✔ Consistency checks
✔ Confidence-graded risk classification
✔ Exportable Risk Snapshot
✔ Highlighted document preview

🌟 Future Ideas

(Planned improvements)

Deep semantic LLM support

Market template comparison (LMA/LSTA)

Multiple document portfolio insights

Enterprise system integrations

Beautiful PDF report export

Document amendments diff viewer

User login and history

🧪 Testing the API

Try these from command-line:

# Health check
curl http://localhost:8000/health

# Sample analysis
curl http://localhost:8000/api/sample

# Analyze real file
curl -X POST http://localhost:8000/api/analyze -F "file=@my_loan.pdf"

🤝 Why This Matters

For banks, legal ops, and compliance teams:

Early risk signals save time

Manual review becomes smarter, not slower

Review costs go down

Teams can focus on what actually matters

LoanDoc Guardian is proof that AI can help reduce risk — without replacing human judgment.

🙏 Acknowledgments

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
