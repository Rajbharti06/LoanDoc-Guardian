# LoanDoc Guardian

A first-pass checker for syndicated loan agreements. Upload a PDF or DOCX and it lists the key clauses it found, what seems to be missing, and where to look.

Hackathon prototype. It is not legal advice.

![Analysis results](images/Result1.png)

## How it works

There is no language model here. The backend extracts the text and applies written rules, so the same file always gives the same result and every finding can be traced to a rule.

1. **Is it a loan agreement?** The file needs at least 3 of 11 signals, such as a defined borrower, events of default or a maturity date. Resumes, offer letters and similar files are rejected without a score.
2. **Find the clauses.** Pattern matching looks for sections such as events of default and financial covenants, with page positions for PDFs.
3. **Check for problems:**
   - no events of default section
   - no financial covenants
   - EBITDA defined more than once
   - schedules that are mentioned but not found near the end of the document
4. **Score it.** The score starts at 100 and loses 10, 5 or 2 points for each high, medium or low finding. One low finding for general interpretive risk is always added, so nothing scores above 98.

The page shows the document with the findings highlighted, and you can export the result as JSON.

## Run it

You need Python 3.11+ and Node.js 20+.

```bash
git clone https://github.com/Rajbharti06/LoanDoc-Guardian.git
cd LoanDoc-Guardian/backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

In a second terminal:

```bash
cd LoanDoc-Guardian/frontend
npm install
npm run dev
```

| Endpoint | Purpose |
|---|---|
| `POST /api/analyze` | Analyse an uploaded file |
| `GET /api/sample` | Example result |
| `GET /docs` | API documentation |

Files are processed on the machine running the backend. The upload is written to a temporary file, which is removed after the analysis.

## Limits

- Pattern matching misses unusual wording and cannot judge what a clause means.
- The score and the confidence labels come from fixed rules. They have not been checked against lawyers' reviews.
- Scanned PDFs without a text layer will not work.
- There is no sign-in, the API accepts requests from any origin, and there are no automated tests. Run it locally.
