# Setup Guide - LoanDoc Guardian

## Quick Setup (5 minutes)

### System Requirements

- Windows 10/11 or macOS 12+
- Python 3.11+
- Node.js 18+
- Approx. 1GB free disk space

### Repository

- GitHub: https://github.com/Rajbharti06/LoanDoc-Guardian

Clone:
```bash
git clone https://github.com/Rajbharti06/LoanDoc-Guardian.git
cd LoanDoc-Guardian
```

### Step 1: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 2: Start Backend Server

```bash
# Make sure you're in the backend directory with venv activated
uvicorn main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

If port 8000 is occupied:
```bash
uvicorn main:app --reload --port 8001
```

### Step 3: Frontend Setup (New Terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

### Step 4: Start Frontend

```bash
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

### Step 5: Open Application

Open your browser and navigate to `http://localhost:5173`

---

## Environment Variables (Optional)

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000
```

If you changed backend port (e.g., 8001), update:
```env
VITE_API_URL=http://localhost:8001
```

---

## Verification

1. **Backend Health Check**
   - Visit: `http://localhost:8000/health`
   - Should return: `{"status":"healthy"}`

2. **Frontend**
   - Visit: `http://localhost:5173`
   - Should see the LoanDoc Guardian upload interface

3. **Test Sample Analysis**
   - Click "View Sample Analysis" button
   - Should display sample risk findings and clauses

---

## Common Issues

### Python/Backend Issues

**Issue**: `python: command not found`  
**Fix**: Use `python3` instead, or install Python from python.org

**Issue**: `pip: command not found`  
**Fix**: Use `python -m pip` instead

**Issue**: `ModuleNotFoundError: No module named 'fastapi'`  
**Fix**: Ensure virtual environment is activated and run `pip install -r requirements.txt` again

### Node/Frontend Issues

**Issue**: `npm: command not found`  
**Fix**: Install Node.js from nodejs.org

**Issue**: `Port 5173 already in use`  
**Fix**: Vite will automatically use the next available port, or kill the process using port 5173

**Issue**: `Cannot connect to API`  
**Fix**: 
- Ensure backend is running on port 8000
- Check browser console for CORS errors
- Verify `VITE_API_URL` in `.env` file

**Issue**: `UnknownErrorException: The API version ... does not match the Worker version ...`  
**Fix**: Upgrade `pdfjs-dist` to match the worker and import the worker using the `.mjs` build in the frontend. See `frontend/src/components/DocumentViewer.tsx`.

---

## Production Build

### Build Frontend

```bash
cd frontend
npm run build
```

Output will be in `frontend/dist/`

### Run Backend in Production

```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Serve Static Frontend

Any static hosting can serve `frontend/dist/`. For quick local preview:
```bash
npx serve frontend/dist
```

---

## Next Steps

1. Upload a sample loan document (PDF or DOCX)
2. Click "Analyze Document"
3. Review the Risk Snapshot
4. Export the report

For more information, see the main [README.md](README.md)

