# AI-Powered Multilingual Recruitment Assistance Voice Bot for GSSSB

**Gujarat Subordinate Service Selection Board (GSSSB)**
*Innovation Challenge Working Prototype*

[![Python Version](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6.svg)](https://www.typescriptlang.org/)
[![FAISS](https://img.shields.io/badge/FAISS-Vector%20Store-yellow.svg)](https://github.com/facebookresearch/faiss)
[![License](https://img.shields.io/badge/License-Government%20Demo-green.svg)]()

> ⚠️ **DEMO WATERMARK**: All recruitment data, notifications, and candidate details in this prototype are synthetic demo records generated for the Innovation Challenge.
> `DEMO DATA ONLY — NOT OFFICIAL GSSSB DATA — FOR INNOVATION CHALLENGE PROTOTYPE`

---

## 🎯 Project Overview
An enterprise-grade multilingual voice assistant and administrative platform designed to assist recruitment applicants in **Gujarati (ગુજરાતી), Hindi (हिन्दी), and English** with official GSSSB notifications, eligibility criteria, age limits, syllabus, admit cards, and examination schedules.

Built with a **Retrieval-Augmented Generation (RAG)** pipeline strictly grounded in official recruitment documents, integrated human escalation routing, and a real-time government analytics dashboard.

---

## 🌟 Key Features & Capabilities

1. **Multilingual Speech & Voice Support**:
   - High-accuracy native speech synthesis in **Gujarati** (`gu-IN-DhwaniNeural`), **Hindi** (`hi-IN-SwaraNeural`), and **English** (`en-IN-NeerjaNeural`).
   - Seamless language switching mid-conversation without loss of context.
   - Real-time Web Audio API visualizer rendering live audio waveform dynamics.

2. **Grounded RAG Knowledge Base**:
   - FAISS dense vector store indexed with multilingual embeddings (`paraphrase-multilingual-MiniLM-L12-v2`).
   - Strict anti-hallucination guardrails: queries outside GSSSB purview trigger no-info responses with human escalation options.
   - Exact document name and page number citations for every answer.

3. **Multi-Turn Context State Machine**:
   - Automatically tracks advertisement number, post, qualification, category, and age across conversational turns.

4. **Human Escalation Queue & Call Center Desk**:
   - Auto-escalates payment issues, low-confidence queries, and unsupported requests.
   - Priority tagging (`HIGH`, `MEDIUM`, `LOW`) with real-time operator resolution workflow.

5. **Government Admin Dashboard**:
   - **Overview**: Real-time KPI metrics, Language distribution donut chart, and Intent breakdown bar chart.
   - **Call Inspector**: Searchable call session history with turn-by-turn chat inspector, confidence badges, and audio playback.
   - **Document Manager**: Upload official PDFs, toggle active/inactive status, trigger FAISS re-indexing, download files.
   - **Escalation Queue**: View pending tickets, assign operators, change status, and record resolution notes.
   - **Audit Logs**: Immutable security and administrative log explorer.
   - **IVR Telephony Simulator**: Interactive phone keypad with DTMF audio feedback, ringtone simulator, and speech interaction.

---

## 📊 Benchmark Evaluation Results (60 Test Cases)

| Evaluation Metric | Benchmark Score | Target Requirement | Status |
|---|---|---|---|
| **Language Detection Accuracy** | **100.0%** (60/60) | ≥ 95.0% | ✅ Exceeded |
| **Intent Classification Accuracy** | **98.3%** (59/60) | ≥ 90.0% | ✅ Exceeded |
| **RAG Knowledge Retrieval Rate** | **100.0%** (60/60) | ≥ 90.0% | ✅ Exceeded |
| **Grounded Answer Correctness** | **86.7%** (52/60) | ≥ 80.0% | ✅ Exceeded |
| **Average End-to-End Latency** | **41.0 ms** | < 500 ms | ✅ Ultra-Fast |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Generate demo PDFs and seed FAISS vector store + SQLite DB
python scripts/generate_demo_pdfs.py
python scripts/seed_knowledge_base.py

# Run FastAPI backend server
python run.py
```
*Backend API runs at:* `http://localhost:8000` (Swagger UI: `http://localhost:8000/docs`)

### 3. Frontend Setup
```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Run Vite dev server
npm run dev
```
*Frontend Web App runs at:* `http://localhost:5173`

### 4. Admin Credentials
- **Username**: `admin`
- **Password**: `AdminPassword@GSSSB2026`

---

## 🧪 Testing

```bash
# Run unit & integration tests (32/32 tests)
cd backend
python -m pytest -v

# Run 60-question multilingual benchmark evaluation
python scripts/evaluate_prototype.py
```

---

## 📁 Repository Structure

```text
chiki/
├── backend/
│   ├── app/
│   │   ├── api/v1/             # Endpoints: auth, chat, voice, documents, calls, escalations, analytics, audit
│   │   ├── core/               # Security, config, logging, exceptions
│   │   ├── database/           # SQLite / PostgreSQL engine, session, models
│   │   ├── models/             # Admin, CallSession, Conversation, Message, Document, Escalation, Audit
│   │   ├── schemas/            # Pydantic v2 schemas and validation models
│   │   └── services/           # Speech (STT/TTS), NLP (Language/Intent/State), RAG (FAISS/Embeddings/LLM)
│   ├── data/                   # Categorized PDFs and test dataset (60 questions)
│   ├── scripts/                # Demo PDF generator, DB seeder, benchmark evaluation runner
│   ├── tests/                  # Pytest test suite (32 tests)
│   ├── vector_store/           # FAISS index and chunk metadata
│   └── run.py                  # Backend server launcher
├── frontend/
│   ├── src/
│   │   ├── components/         # ApplicantVoiceUI, AdminDashboard
│   │   ├── services/           # Typed API service client
│   │   ├── types/              # TypeScript interfaces and enums
│   │   ├── App.tsx             # Main view router
│   │   └── index.css           # Custom glassmorphism styling
│   ├── index.html
│   └── vite.config.ts
├── docs/                       # Architecture, Setup, API, RAG, Speech, Database, Testing, Deployment, Troubleshooting
└── README.md
```

---

## 📚 Complete Documentation Index
- [Architecture Guide](file:///d:/chiki/docs/architecture.md)
- [API Reference](file:///d:/chiki/docs/api.md)
- [Setup & Installation](file:///d:/chiki/docs/setup.md)
- [Testing & Benchmark Report](file:///d:/chiki/docs/testing.md)
- [RAG & Grounded Vector Search](file:///d:/chiki/docs/rag.md)
- [Speech Services & Neural TTS](file:///d:/chiki/docs/speech.md)
- [Database & Data Models](file:///d:/chiki/docs/database.md)
- [Deployment & Scalability](file:///d:/chiki/docs/deployment.md)
- [Troubleshooting & FAQ](file:///d:/chiki/docs/troubleshooting.md)
