# GSSSB Multilingual AI Recruitment Voice Bot - Troubleshooting & FAQ Guide

## 1. Overview
This troubleshooting guide provides solutions for common technical issues, configuration errors, audio streaming hurdles, and database/FAISS anomalies encountered during development, testing, and production deployment.

---

## 2. Common Issues & Solutions

### A. Audio & Microphone Issues

#### Issue: Browser says "Microphone permission denied" or `NotAllowedError`
- **Cause**: The browser blocked microphone access or the web application is served over insecure HTTP on a non-localhost origin.
- **Resolution**:
  1. Ensure you access the app via `http://localhost:5173` or a secure HTTPS domain (`https://...`). Web Audio API `getUserMedia` is disabled on plain HTTP (except localhost).
  2. In Chrome/Edge, click the padlock/tune icon on the address bar -> **Site Settings** -> **Microphone** -> Set to **Allow**.

#### Issue: TTS Audio does not play automatically
- **Cause**: Modern browsers block unmuted autoplay without user gesture.
- **Resolution**: The voice assistant requires an initial user interaction (clicking the mic button or "Start Call"). Audio context is automatically unlocked upon the first click.

---

### B. FAISS Vector Store & RAG Retrieval

#### Issue: `RuntimeError: FAISS index file not found` or 0 documents retrieved
- **Cause**: The vector index has not been seeded or the file path in `.env` is incorrect.
- **Resolution**:
  Run the seed script to regenerate demo PDFs and index them into FAISS:
  ```bash
  cd backend
  python scripts/generate_demo_pdfs.py
  python scripts/seed_knowledge_base.py
  ```
  Verify that `vector_store/gsssb_index.faiss` and `vector_store/gsssb_metadata.json` exist.

#### Issue: Low RAG similarity scores or generic answers
- **Cause**: Query is in a mixed script or contains colloquial recruitment terms.
- **Resolution**: The system utilizes multilingual embeddings (`paraphrase-multilingual-MiniLM-L12-v2`) which maps Gujarati, Hindi, and English into a shared vector space. Ensure the `SIMILARITY_THRESHOLD` in `.env` is set between `0.25` and `0.35`.

---

### C. Speech-to-Text & Neural Voice Services

#### Issue: `edge-tts` connection timeout or failure
- **Cause**: Network restriction reaching Microsoft Edge TTS endpoint.
- **Resolution**:
  The speech service in `app/services/speech/tts_service.py` is configured with an automatic fallback mechanism:
  - If `edge-tts` is unreachable, it logs a warning and falls back to a clean mock WAV speech synthesizer so the API and UI never crash.

#### Issue: Language detected incorrectly for short inputs (e.g. "12th pass")
- **Cause**: Numbers and acronyms lack sufficient unicode script characteristics.
- **Resolution**: The `LanguageDetector` in `app/services/nlp/language_detector.py` uses script-range regex matching (Gujarati Unicode `\u0A80-\u0AFF`, Devanagari `\u0900-\u097F`) followed by conversation session preferred language fallback. If no specific script is detected, it defaults to the session's active language.

---

### D. Database & Authentication

#### Issue: `401 Unauthorized` on Admin API endpoints
- **Cause**: JWT token has expired or is missing from request header.
- **Resolution**:
  1. Default access token lifespan is 8 hours (480 minutes).
  2. Log in again at `/api/v1/auth/login` to obtain a fresh token.
  3. Ensure the `Authorization` header is formatted as `Bearer <token>`.

#### Issue: Resetting Database to clean state
- **Resolution**:
  Delete the database and re-seed:
  ```bash
  cd backend
  rm gsssb_voicebot.db
  python scripts/generate_demo_pdfs.py
  python scripts/seed_knowledge_base.py
  ```

---

## 3. Diagnostic Commands Reference

| Check | Command |
|---|---|
| Verify Backend Health | `curl http://localhost:8000/api/v1/health` |
| Check Vector Store Status | `python -c "from app.services.rag.faiss_store import FAISSVectorStore; vs=FAISSVectorStore(); vs.load(); print('Total Chunks:', vs.index.ntotal if vs.index else 0)"` |
| Run All Pytests | `pytest -v` |
| Run Multilingual Benchmark | `python scripts/evaluate_prototype.py` |
| Build Frontend Bundle | `cd frontend && npm run build` |
