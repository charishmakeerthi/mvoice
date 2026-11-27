# GSSSB Multilingual AI Recruitment Voice Bot - Complete API Reference (v1)

Base URL: `http://localhost:8000/api/v1`

---

## 1. System & Health

### `GET /health`
Returns backend operational status, database connectivity, uptime, and supported languages.

**Response (200 OK):**
```json
{
  "success": true,
  "message": "GSSSB Multilingual Voice Bot Backend is active and healthy.",
  "data": {
    "service": "GSSSB Multilingual AI Recruitment Voice Bot",
    "version": "1.0.0",
    "status": "OPERATIONAL",
    "database_status": "healthy",
    "uptime_seconds": 24.5,
    "supported_languages": ["gu", "hi", "en"],
    "default_language": "gu"
  }
}
```

---

## 2. Authentication

### `POST /auth/login`
Authenticates administrator/operator credentials and returns a signed JWT access token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "AdminPassword@GSSSB2026"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Authentication successful.",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 28800,
    "user_id": "9615cb3d-4c31-...",
    "username": "admin",
    "role": "SUPER_ADMIN"
  }
}
```

### `GET /auth/me`
*Requires `Authorization: Bearer <token>`*
Returns current authenticated administrator profile.

---

## 3. Applicant Chat & Multilingual RAG

### `POST /chat/session`
Initiates a new voice or web chat session.

**Request Body:**
```json
{
  "channel": "WEB_VOICE",
  "preferred_language": "gu"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Session initialized successfully.",
  "data": {
    "session_id": "4e12...",
    "session_token": "a1b2c3...",
    "conversation_id": "7f89...",
    "preferred_language": "gu",
    "greeting_message": "નમસ્તે! હું GSSSB ભરતી સહાયક છું..."
  }
}
```

### `POST /chat/message`
Processes an applicant text or transcribed voice query through the RAG engine.

**Request Body:**
```json
{
  "session_id": "4e12...",
  "message": "જુનિયર ક્લાર્કની પરીક્ષા પદ્ધતિ શું છે?",
  "language": "gu"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Query processed successfully.",
  "data": {
    "response_text": "જુનિયર ક્લાર્ક (જાહેરાત ક્રમાંક 212/2023-24) માટે સ્પર્ધાત્મક પરીક્ષા...",
    "language": "gu",
    "detected_intent": "EXAM_PATTERN",
    "confidence_score": 0.95,
    "citations": [
      {
        "document_name": "Advt_212_202324_Junior_Clerk.pdf",
        "page_number": 1,
        "clause": "Para 4: Examination Scheme"
      }
    ],
    "requires_escalation": false
  }
}
```

---

## 4. Multilingual Speech & Voice

### `POST /voice/synthesize`
Synthesizes neural voice audio in Gujarati (`gu-IN`), Hindi (`hi-IN`), or English (`en-IN`).

**Request Body:**
```json
{
  "text": "નમસ્તે, હું તમારી શું મદદ કરી શકું?",
  "language": "gu"
}
```

**Response:** Returns `audio/wav` binary stream.

---

## 5. Knowledge Base & Document Management

### `POST /documents/upload`
*Requires Admin Auth*
Uploads and indexes official PDF documents (`multipart/form-data`).

### `GET /documents`
*Requires Admin Auth*
Lists indexed documents with status, chunk counts, and category filters.

### `PATCH /documents/{id}/status`
*Requires Admin Auth*
Updates document status (`ACTIVE`, `INACTIVE`, `ARCHIVED`).

### `POST /documents/{id}/index`
*Requires Admin Auth*
Extracts text chunks from the PDF and rebuilds the FAISS vector index embeddings.

---

## 6. Human Escalations & Call Center

### `POST /escalations`
Creates an escalation ticket for unresolved or complex queries.

**Request Body:**
```json
{
  "session_id": "4e12...",
  "reason": "Payment deducted twice, fee confirmation pending",
  "priority": "HIGH"
}
```

### `GET /escalations`
*Requires Admin Auth*
Lists all tickets with filter options by status (`OPEN`, `IN_PROGRESS`, `RESOLVED`).

### `PATCH /escalations/{id}`
*Requires Admin Auth*
Updates ticket status, assigns operator, and records resolution notes.

---

## 7. Admin Analytics & Audit Logs

### `GET /analytics/overview`
Returns summary KPI metrics (total sessions, resolution rate, escalation rate, average latency).

### `GET /analytics/languages`
Returns distribution of interactions across Gujarati, Hindi, and English.

### `GET /analytics/intents`
Returns distribution of queries across recruitment intents (`AGE_LIMIT`, `SYLLABUS`, `FEE`, etc.).

### `GET /audit-logs`
*Requires Admin Auth*
Retrieves immutable system and administrative action audit logs.
