# GSSSB Multilingual AI Recruitment Voice Bot - Implementation Plan

## Executive Summary & Innovation Challenge Context
The **Gujarat Subordinate Service Selection Board (GSSSB)** requires an AI-powered multilingual voice assistant capable of handling applicant queries in **Gujarati, Hindi, and English** regarding recruitment notifications, eligibility, syllabus, admit cards, exam schedules, reservation rules, and results. The system must utilize Retrieval-Augmented Generation (RAG) strictly grounded in official recruitment documents, provide fallback and escalation to human operators, and offer an administrative analytics dashboard.

---

## Part A: Project Audit & Repository Status

A full audit of the current workspace (`d:\chiki`) was performed:

| Audit Item | Current Status | Details / Findings |
| :--- | :--- | :--- |
| **1. Existing Architecture** | **None (Greenfield)** | Directory is completely empty. No legacy codebase or constraints. |
| **2. Existing Frontend** | **None** | Needs to be initialized with React + TypeScript + Tailwind CSS / Vanilla CSS. |
| **3. Existing Backend** | **None** | Needs FastAPI backend structure with modular architecture. |
| **4. Existing AI Models** | **None** | Model providers (STT, LLM, Embeddings, TTS) to be integrated behind clean interfaces. |
| **5. Existing APIs** | **None** | REST + WebSocket endpoints to be built for voice, chat, documents, and admin analytics. |
| **6. Existing Database** | **None** | SQLite with SQLAlchemy 2.0 ORM will be initialized (PostgreSQL-migratable schema). |
| **7. Existing Speech Modules**| **None** | Pluggable STT/TTS interfaces to support Faster-Whisper/Whisper, Indic ASR, and neural TTS (edge-tts/gTTS). |
| **8. Existing RAG Components**| **None** | PDF extraction (PyMuPDF), chunking, multilingual embeddings, FAISS vector index to be built. |
| **9. Missing Components** | **All components** | Complete end-to-end stack needs structured, phased implementation. |
| **10. Broken/Disconnected** | **None** | Clean slate with no conflicting dependencies or corrupted configs. |

---

## Part B: System Architecture & Technical Design

### 1. High-Level Architecture Flow

```mermaid
flowchart TD
    subgraph Client Layer
        MIC[Applicant Microphone / Web Audio]
        UI[React Multilingual Voice UI]
        ADMIN[Admin Analytics Dashboard]
    end

    subgraph API Gateway & Backend [FastAPI Application]
        ROUTER[API Router & Auth Middleware]
        CONV_ENG[Conversation State & Slot Manager]
        AUDIT[Audit Logger & Escalation Engine]
    end

    subgraph Speech Layer [Pluggable Interfaces]
        STT[Speech-to-Text: Faster-Whisper / Indic ASR]
        LANG[Language Detection: FastText / Whisper Lang]
        TTS[Text-to-Speech: Edge-TTS / gTTS / IndicTTS]
    end

    subgraph RAG & AI Intelligence Layer
        EMB[Multilingual Embeddings: sentence-transformers / BAAI-bge-m3]
        FAISS[(FAISS Vector Database)]
        LLM[Grounded LLM: Gemini / OpenAI / Local Ollama]
        PROMPT[Strict Grounding & Anti-Hallucination Guardrails]
    end

    subgraph Persistence Layer
        DB[(SQLite / PostgreSQL Relational DB)]
        DOCS[Document Storage / PDF Repository]
    end

    MIC -->|Audio 16kHz| UI
    UI -->|POST /api/voice/transcribe| ROUTER
    ROUTER --> STT
    STT --> LANG
    LANG --> CONV_ENG
    CONV_ENG -->|Search Query| EMB
    EMB --> FAISS
    FAISS -->|Retrieved Chunks + Metadata| PROMPT
    PROMPT --> LLM
    LLM -->|Grounded Text Response| TTS
    TTS -->|Audio Buffer/URL| UI
    CONV_ENG --> AUDIT
    AUDIT --> DB
    DOCS --> EMB
    ADMIN -->|Analytics / Document Management| ROUTER
```

### 2. Conversation State & Grounding Logic

```mermaid
stateDiagram-v2
    [*] --> Listening
    Listening --> Transcribing: Audio Captured
    Transcribing --> LanguageDetected: STT Output
    LanguageDetected --> IntentClassification: Parse Query
    IntentClassification --> SlotCheck: Extract Entities (Advt, Post, Age, Category)
    
    state SlotCheck {
        [*] --> CheckRequiredSlots
        CheckRequiredSlots --> SlotsMissing: Missing Key Info
        CheckRequiredSlots --> SlotsComplete: All Info Available
    }
    
    SlotsMissing --> FollowUpQuestion: Generate Guided Clarification Prompt
    SlotsComplete --> RAGRetrieval: Query FAISS Vector Store
    
    RAGRetrieval --> ConfidenceEvaluation: Chunks Retrieved
    ConfidenceEvaluation --> GroundedLLM: Relevant Context Found (Score >= Threshold)
    ConfidenceEvaluation --> EscalationCheck: No Match / Out-of-Scope / Low Confidence
    
    EscalationCheck --> HumanEscalation: Log Reason & Mark Session
    HumanEscalation --> SynthesisTTS: Inform User of Transfer/Helpdesk
    GroundedLLM --> SynthesisTTS: Synthesize Audio in Target Language
    FollowUpQuestion --> SynthesisTTS
    SynthesisTTS --> Speaking: Playback to Applicant
    Speaking --> [*]
```

### 3. Database Schema Design (Relational Entity Relationship)

```mermaid
erDiagram
    AdminUser ||--o{ AuditLog : performs
    CallSession ||--o{ Conversation : contains
    Conversation ||--o{ Message : has
    Conversation ||--o| Escalation : triggers
    Document ||--o{ DocumentChunk : contains
    
    AdminUser {
        string id PK
        string username UK
        string hashed_password
        string role
        boolean is_active
        datetime created_at
    }

    CallSession {
        string id PK
        string session_token UK
        string applicant_language
        string status
        float duration_seconds
        datetime started_at
        datetime ended_at
    }

    Conversation {
        string id PK
        string session_id FK
        string current_advertisement
        string current_intent
        string language
        json slot_state
        boolean is_escalated
        datetime created_at
        datetime updated_at
    }

    Message {
        string id PK
        string conversation_id FK
        string sender_type
        text text_content
        string audio_url
        string detected_language
        string intent
        float confidence_score
        json retrieved_sources
        float response_time_ms
        datetime created_at
    }

    Document {
        string id PK
        string title
        string advertisement_number
        string category
        string file_path
        int total_pages
        string file_hash
        string status
        boolean is_demo_data
        datetime uploaded_at
    }

    DocumentChunk {
        string id PK
        string document_id FK
        int chunk_index
        int page_number
        string section_title
        text chunk_text
        json chunk_metadata
        int embedding_index
    }

    Escalation {
        string id PK
        string conversation_id FK
        string call_id FK
        string reason
        string status
        string priority
        text user_query_summary
        datetime created_at
        datetime resolved_at
    }

    AuditLog {
        string id PK
        string admin_id FK
        string action
        string target_entity
        string ip_address
        json details
        datetime timestamp
    }
```

---

## Part C: Technology & Model Stack Selection

1. **Backend Framework**:
   - **FastAPI** with `uvicorn` for high-performance async REST & WebSocket endpoints.
   - **Pydantic v2** for rigorous schema definition and runtime payload validation.
   - **SQLAlchemy 2.0 (Async/Sync)** + **SQLite** (structured with clean migration path to PostgreSQL).

2. **RAG & Knowledge Base Engine**:
   - **PyMuPDF (`fitz`)**: Fast, high-fidelity PDF text extraction with page numbers, bounding boxes, and tabular section parsing.
   - **Sentence Transformers / Multilingual Embeddings**: `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` or `BAAI/bge-m3` for high-accuracy cross-lingual matching (Gujarati, Hindi, English).
   - **FAISS (`faiss-cpu`)**: Lightweight, in-memory/on-disk vector index for sub-millisecond similarity search with metadata filtering.
   - **Strict Grounded LLM Layer**: Google Gemini API (`gemini-2.0-flash` / `gemini-1.5-flash`) or local/OpenAI-compatible endpoints with temperature 0.0 and rigorous anti-hallucination prompts.

3. **Speech & Multilingual Layer**:
   - **STT (Speech-to-Text)**: Pluggable `SpeechToText` base interface. Implementations for **Faster-Whisper** (`whisper-base` / `small` with Indic multilingual support) and fallback Web Speech API transcript input.
   - **TTS (Text-to-Speech)**: Pluggable `TextToSpeech` base interface. Implementations for **Microsoft Edge-TTS** (`edge-tts` - natural Indian voices: `gu-IN-DhwaniNeural`, `hi-IN-SwaraNeural`, `en-IN-NeerjaNeural`) and **gTTS** fallback.
   - **Language Detection**: FastText / Whisper automatic language token detection supporting Gujarati (`gu`), Hindi (`hi`), English (`en`).

4. **Frontend Architecture**:
   - **React (Vite + TypeScript)** with clean component hierarchy.
   - **Audio Recording**: Web Audio API (`MediaRecorder` with 16kHz mono WAV/WebM output).
   - **UI Design**: Professional, high-contrast government portal design (GSSSB theme), responsive layout, accessibility compliant.

---

## Part D: Comprehensive Phased Roadmap

```text
Phase 1: Backend Foundation, DB Schema, Security, Base APIs, Logging & Error Handling [CURRENT PHASE]
Phase 2: RAG Pipeline, PDF Ingestion, Chunking, FAISS Vector Index & Retrieval Service
Phase 3: Conversation Engine, Intent Detection, Slot Filling, Grounded LLM Prompting & Escalation
Phase 4: Multilingual STT & Neural TTS Speech Services (Gujarati, Hindi, English)
Phase 5: Applicant Voice Assistant Frontend (Microphone, Audio Playback, Multilingual UI)
Phase 6: Admin Dashboard (Analytics KPI Cards, Charts, Conversation Inspector, Document Manager)
Phase 7: End-to-End Integration, 50-100 Question Multilingual Evaluation Suite, Benchmarking & Documentation
```

---

## Part E: Phase 1 Detailed Implementation Plan (Backend Foundation)

### 1. File Structure to Create in Phase 1

```text
d:\chiki\
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI application factory & middleware
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py               # Pydantic BaseSettings, app configs, env loading
│   │   │   ├── security.py             # Password hashing (bcrypt), JWT generation/validation
│   │   │   ├── logging.py              # Structured JSON/console logger with Request-ID tracking
│   │   │   └── exceptions.py           # Standardized custom API exceptions & handlers
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   ├── session.py              # SQLAlchemy engine, session maker, DB dependency
│   │   │   ├── base.py                 # DeclarativeBase with common timestamp mixin
│   │   │   └── init_db.py              # Initial DB tables creation and default admin seeder
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── admin.py                # AdminUser model
│   │   │   ├── session.py              # CallSession model
│   │   │   ├── conversation.py         # Conversation & Message models
│   │   │   ├── document.py             # Document & DocumentChunk models
│   │   │   ├── escalation.py           # Escalation record model
│   │   │   └── audit.py                # AuditLog model
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── common.py               # Standard API response envelopes & pagination
│   │   │   ├── auth.py                 # Token, Login, User schemas
│   │   │   ├── chat.py                 # Chat request/response schemas
│   │   │   ├── voice.py                # Transcription/Synthesis schemas
│   │   │   ├── document.py             # Document metadata & upload schemas
│   │   │   ├── escalation.py           # Escalation create/list schemas
│   │   │   └── analytics.py            # Dashboard metrics & chart schemas
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── router.py               # Root API v1 router aggregator
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── health.py           # Health check & system status
│   │   │       ├── auth.py             # Admin login & token verify
│   │   │       ├── chat.py             # Chat session endpoints (stubs for Phase 1)
│   │   │       ├── voice.py            # Voice transcription/synthesis stubs
│   │   │       ├── documents.py        # Document management stubs
│   │   │       ├── escalations.py      # Escalation management stubs
│   │   │       └── analytics.py        # Analytics overview stubs
│   ├── data/
│   │   ├── advertisements/             # Official / Demo notification PDFs
│   │   ├── faq/
│   │   ├── rules/
│   │   ├── syllabus/
│   │   ├── examination/
│   │   └── results/
│   ├── vector_store/                   # Storage for FAISS index files
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py                 # Test fixtures & test DB setup
│   │   ├── test_health.py              # Health check endpoint test
│   │   ├── test_auth.py                # Admin authentication & JWT test
│   │   └── test_database.py            # Model creation & CRUD verification
│   ├── requirements.txt                # Production & development dependencies
│   ├── .env.example                    # Environment variables template
│   └── .env                            # Local environment configuration
└── README.md
```

### 2. Proposed Core Components in Phase 1

1. **Configuration & Settings (`app/core/config.py`)**:
   - Environment-based loading with `pydantic-settings`.
   - Settings for App name, API prefix, Secret Key, JWT expiration, CORS origins, Database URL (`sqlite:///./gsssb_voicebot.db`), Storage paths, and AI model configurations.

2. **Security & Authentication (`app/core/security.py`)**:
   - Password hashing with `bcrypt` (via `passlib` / `bcrypt` directly).
   - JWT token creation and decoding with HS256 algorithm.
   - FastAPI `OAuth2PasswordBearer` dependency for protecting admin endpoints.

3. **Database & ORM Models (`app/database/` and `app/models/`)**:
   - All 8 entities implemented with proper foreign keys, indexes, and JSON column types:
     - `AdminUser`: Authentication & role management
     - `CallSession`: Tracking applicant voice sessions & duration
     - `Conversation`: State tracking (current advertisement, intent, language, slots)
     - `Message`: Turn-by-turn logs with latency, confidence score, and retrieved sources
     - `Document`: Uploaded PDF metadata, category, and parsing status
     - `DocumentChunk`: Text chunks, embeddings pointer, page number, section
     - `Escalation`: Human assistance queue with reason and priority
     - `AuditLog`: System security and administrative action audit trail

4. **Pydantic Schemas (`app/schemas/`)**:
   - Type-safe input validation and response serialization.
   - Consistent `ApiResponse[T]` envelope with `success`, `data`, `message`, `timestamp`.

5. **Logging & Middleware (`app/core/logging.py` & `app/main.py`)**:
   - Custom middleware that assigns a unique `X-Request-ID` to every HTTP request.
   - Logs execution time and HTTP status for all API calls.

6. **Error Handling & Exception Envelopes (`app/core/exceptions.py`)**:
   - Global exception handler catching `AppException`, `RequestValidationError`, and unhandled 500 exceptions, returning standard JSON errors without exposing Python tracebacks.

---

## User Review & Next Steps

Please review the proposed architecture and Phase 1 implementation plan. Upon your approval, Phase 1 will be executed immediately, setting up the backend foundation, database tables, schemas, security, and verification test suite.
