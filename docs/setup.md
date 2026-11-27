# GSSSB Multilingual AI Voice Bot - Complete Setup & Installation Guide

## 1. Prerequisites
- **Python**: 3.10, 3.11, or 3.12
- **Node.js**: v18+ and npm
- **Git**
- **Modern Web Browser**: Google Chrome, Microsoft Edge, or Mozilla Firefox with microphone permissions enabled.

---

## 2. Backend Setup

### 2.1 Navigate to backend directory
```bash
cd backend
```

### 2.2 Install Python dependencies
```bash
pip install -r requirements.txt
```

### 2.3 Configure environment variables
Create `.env` from `.env.example`:
```bash
cp .env.example .env
```
*(Default settings use SQLite database and local FAISS vector store automatically)*

### 2.4 Seed Demo Knowledge Base & Vector Store
Generate the official prototype demo PDFs and build the FAISS vector index:
```bash
python scripts/generate_demo_pdfs.py
python scripts/seed_knowledge_base.py
```
This indexes:
1. `Advt_212_202324_Junior_Clerk.pdf` (Junior Clerk & Assistant Depot Manager)
2. `Advt_213_202324_Senior_Clerk.pdf` (Senior Clerk & Head Clerk)
3. `GSSSB_Recruitment_Rules_General.pdf` (Age relaxation, sports quota, female reservation)
4. `GSSSB_Examination_Syllabus_Scheme.pdf` (Group A & Group B CCE examination pattern)
5. `GSSSB_Frequently_Asked_Questions.pdf` (Payment issues, admit card download, exam centers)
6. `GSSSB_Call_Center_SOP_Escalation.pdf` (Operator resolution guidelines)

### 2.5 Run Backend Server
```bash
python run.py
```
*Backend runs on: `http://localhost:8000`*
- Interactive Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health Check: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## 3. Frontend Setup

### 3.1 Navigate to frontend directory
```bash
cd frontend
```

### 3.2 Install NPM dependencies
```bash
npm install
```

### 3.3 Run Frontend Development Server
```bash
npm run dev
```
*Frontend runs on: `http://localhost:5173`*

---

## 4. Default Admin Credentials

- **Username**: `admin`
- **Password**: `AdminPassword@GSSSB2026`
- **Role**: `SUPER_ADMIN`

---

## 5. Verification & Testing

### Run Pytest Suite
```bash
cd backend
python -m pytest -v
```

### Run 60-Question Multilingual Benchmark Evaluation
```bash
cd backend
python scripts/evaluate_prototype.py
```

### Build Frontend Production Bundle
```bash
cd frontend
npm run build
```
