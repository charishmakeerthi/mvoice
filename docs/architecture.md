# GSSSB Multilingual AI Recruitment Voice Bot - Complete Architecture Document

## 1. Executive Summary
The **Gujarat Subordinate Service Selection Board (GSSSB)** AI-Powered Multilingual Recruitment Voice Bot is an end-to-end voice and text conversational system tailored for government recruitment queries. It provides real-time, zero-hallucination assistance in **Gujarati (ગુજરાતી), Hindi (हिन्दी), and English**.

---

## 2. End-to-End System Architecture

```text
                                 ┌─────────────────────────────────┐
                                 │   Applicant Channels            │
                                 │  • Web Voice UI (Microphone)    │
                                 │  • Telephony / IVR Simulator    │
                                 │  • Multi-Turn Text Chat         │
                                 └───────────────┬─────────────────┘
                                                 │
                                                 ▼
                                 ┌─────────────────────────────────┐
                                 │   Multilingual Speech Layer     │
                                 │  • Web Audio PCM Recorder       │
                                 │  • Faster-Whisper / STT Engine  │
                                 │  • Edge-TTS Neural Synthesis    │
                                 │    (gu-IN, hi-IN, en-IN)        │
                                 └───────────────┬─────────────────┘
                                                 │
                                                 ▼
                                 ┌─────────────────────────────────┐
                                 │   Language & Intent Engine      │
                                 │  • Unicode Script Detection     │
                                 │  • Multilingual Regex + NLP     │
                                 │  • Multi-Turn State & Context   │
                                 │    (Advt, Post, Category, Age)  │
                                 └───────────────┬─────────────────┘
                                                 │
                                                 ▼
                                 ┌─────────────────────────────────┐
                                 │   RAG & Grounded Generation     │
                                 │  • FAISS Vector Store (L2 Index)│
                                 │  • Sentence-Transformers        │
                                 │    (paraphrase-multilingual)    │
                                 │  • Strict Anti-Hallucination    │
                                 │    Guardrails & Citations       │
                                 └───────┬─────────────────┬───────┘
                                         │                 │
                         Confidence ≥ 0.35                 Confidence < 0.35 / Out of Scope
                                         │                 │
                                         ▼                 ▼
                         ┌───────────────────────┐ ┌───────────────────────┐
                         │ Synthesized Grounded  │ │ Human Escalation      │
                         │ Voice / Text Response │ │ Queue Ticket Creation │
                         └───────────────────────┘ └───────────────────────┘
                                         │
                                         ▼
                         ┌─────────────────────────────────────────┐
                         │   Admin Call-Center Dashboard           │
                         │  • Live Resolution & Intent Analytics   │
                         │  • Call Inspector & Waveform Player     │
                         │  • Dynamic Document Manager & Indexer   │
                         │  • Escalation Queue Resolution Desk     │
                         │  • Real-Time IVR Telephony Simulator    │
                         └─────────────────────────────────────────┘
```

---

## 3. Core Subsystems

### 3.1 Multilingual Speech Subsystem
- **Language Detection (`LanguageDetector`)**: Fast regex matching across Unicode script boundaries (Gujarati: `\u0A80-\u0AFF`, Devanagari: `\u0900-\u097F`, Latin: English). Falls back to session state context for numeric and mixed queries.
- **Speech-to-Text (`SpeechToTextService`)**: Translates applicant voice input into text with fallback transcription.
- **Neural TTS (`TextToSpeechService`)**: Synthesizes high-fidelity neural audio using Microsoft Edge TTS voices:
  - **Gujarati**: `gu-IN-DhwaniNeural`
  - **Hindi**: `hi-IN-SwaraNeural`
  - **English**: `en-IN-NeerjaNeural`
  - In offline or network-isolated setups, seamlessly switches to a pure-Python WAV audio synthesizer.

### 3.2 Retrieval-Augmented Generation (RAG) Subsystem
- **PDF Extraction & Chunking (`DocumentProcessor`)**: Ingests official PDF notifications, extracts clean text, and creates semantic chunks (500 tokens, 100 token overlap) with exact page numbers.
- **FAISS Vector Store (`FAISSVectorStore`)**: 384-dimensional dense vector index using cosine/L2 normalized embeddings (`paraphrase-multilingual-MiniLM-L12-v2`).
- **Strict Grounding (`GroundedLLMService`)**: Generates answers strictly from retrieved document chunks. Injects official citation watermarks (`DEMO DATA ONLY — NOT OFFICIAL GSSSB DATA — FOR INNOVATION CHALLENGE PROTOTYPE`).

### 3.3 Multi-Turn State Management (`ConversationStateManager`)
- Maintains persistent session variables:
  - `advertisement_number` (e.g., `212/2023-24`, `213/2023-24`)
  - `post_name` (e.g., `Junior Clerk`, `Senior Clerk`, `Head Clerk`)
  - `qualification` (e.g., `Graduate`, `12th Pass`)
  - `category` (e.g., `General`, `EWS`, `SEBC`, `SC`, `ST`)
  - `age` (e.g., `33 years`, `38 years`)
- Enables natural follow-up queries such as *"What is the age limit for this?"* following an initial advertisement mention.

### 3.4 Human Agent Escalation & Audit Subsystem
- When intent is classified as `OUT_OF_SCOPE` or similarity confidence is low:
  1. Escalation ticket is automatically filed in SQLite (`escalations` table).
  2. Ticket is tagged with priority (`HIGH`, `MEDIUM`, `LOW`), session ID, applicant query, and system notes.
  3. Escalation queue in the Admin Dashboard notifies call-center operators in real time for manual handling and resolution.
- Security and document actions are permanently recorded in the immutable `audit_logs` table.

---

## 4. Frontend Web Architecture (React 18 + TypeScript + Vite)
- **Applicant Voice Interface (`ApplicantVoiceUI.tsx`)**:
  - Live Web Audio API visualizer rendering dynamic sound waves.
  - Multi-lingual language switcher (ગુજરાતી, हिन्दी, English).
  - Quick-prompt suggestion pills for top recruitment queries.
  - Audio playback controls and expandable official notification citation cards.
  - One-click human supervisor escalation button.
- **Admin Call-Center Dashboard (`AdminDashboard.tsx`)**:
  - **Overview**: 4 KPI cards (Total Sessions, Resolution Rate, Escalation Rate, Avg Latency), Language Donut Chart, Intent Distribution Bar Chart.
  - **Call Inspector**: Searchable call session history with turn-by-turn chat inspector, confidence badges, and audio playback.
  - **Document Manager**: Upload official PDFs, toggle active/inactive status, trigger FAISS re-indexing, download files.
  - **Escalation Queue**: View pending tickets, assign operators, change status (`RESOLVED`, `IN_PROGRESS`), and add resolution notes.
  - **Audit Logs**: Immutable security log explorer with severity filters.
  - **IVR Simulator**: Interactive phone keypad with DTMF audio feedback, ringtone simulator, and real-time IVR speech interaction.

---

## 5. Security Architecture
- **Authentication**: JWT tokens signed with HS256 secret keys, bcrypt password hashing.
- **Role-Based Access Control (RBAC)**: `SUPER_ADMIN`, `ADMIN`, `OPERATOR`, `VIEWER`.
- **API Protection**: Standardized JSON error envelopes, CORS configuration for authorized origins, input validation via Pydantic v2 schemas.
