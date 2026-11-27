# GSSSB Multilingual AI Recruitment Voice Bot - Deployment Guide

## 1. Overview
This document outlines production deployment strategies, containerization, environment security, and scalability guidelines for the **GSSSB Multilingual AI Voice Bot**.

---

## 2. Production Architecture

```text
                                  [ Internet / Applicants ]
                                              │
                                       (HTTPS / WSS)
                                              ▼
                                    [ Nginx Reverse Proxy ]
                           ┌──────────────────┴──────────────────┐
                           ▼                                     ▼
                [ Frontend Static Assets ]            [ Backend FastAPI App ]
                 (Vite / React Production)             (Uvicorn + Gunicorn Workers)
                                                                 │
                                                       ┌─────────┴─────────┐
                                                       ▼                   ▼
                                              [ SQLite / PostgreSQL ]  [ FAISS Index ]
```

---

## 3. Environment Variables & Secret Configuration

Create a production `.env` file inside `backend/`:

```env
# Application
PROJECT_NAME="GSSSB Multilingual Recruitment Voice Bot"
ENVIRONMENT=production
DEBUG=false
SECRET_KEY="<GENERATE_64_CHAR_CRYPTOGRAPHIC_SECRET_KEY>"
API_V1_STR="/api/v1"

# Database (PostgreSQL for Enterprise Scale)
DATABASE_URL="postgresql+asyncpg://gsssb_admin:<STRONG_PASSWORD>@localhost:5432/gsssb_voicebot_prod"

# Security & Tokens
ACCESS_TOKEN_EXPIRE_MINUTES=480
ALGORITHM="HS256"

# Initial Superadmin Setup
DEFAULT_ADMIN_USERNAME="gsssb_admin"
DEFAULT_ADMIN_PASSWORD="<SECURE_INITIAL_PASSWORD>"
DEFAULT_ADMIN_EMAIL="admin@gsssb.gujarat.gov.in"

# Vector Store & Embeddings
FAISS_INDEX_PATH="vector_store/gsssb_index.faiss"
EMBEDDING_MODEL="paraphrase-multilingual-MiniLM-L12-v2"
TOP_K_RESULTS=5
SIMILARITY_THRESHOLD=0.35

# Speech Services
DEFAULT_VOICE_LANGUAGE="gu"
STT_MODEL_SIZE="base"
TTS_ENGINE="edge-tts"
```

---

## 4. Backend Containerization (Docker)

### `Dockerfile.backend`
```dockerfile
FROM python:3.12-slim AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ /app/

# Initialize and seed database + vector store
RUN python scripts/generate_demo_pdfs.py && python scripts/seed_knowledge_base.py

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

---

## 5. Frontend Production Build & Hosting

### Building the React SPA
```bash
cd frontend
npm install
npm run build
```
The production bundle will be output to `frontend/dist/`.

### Serving with Nginx
```nginx
server {
    listen 80;
    server_name voicebot.gsssb.gujarat.gov.in;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name voicebot.gsssb.gujarat.gov.in;

    ssl_certificate /etc/letsencrypt/live/voicebot.gsssb.gujarat.gov.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/voicebot.gsssb.gujarat.gov.in/privkey.pem;

    # Frontend Single Page App
    location / {
        root /var/www/gsssb-voicebot/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API & WebSocket Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 6. Telephony / IVR Integration Architecture

For deployment in official Gujarat State Wide Area Network (GSWAN) or State Data Centre (SDC):
1. **SIP Trunking**: Route incoming calls from GSSSB helpline (e.g., 079-XXXXXXX) via Asterisk / FreePBX SIP Gateway.
2. **Audio Streaming**: Stream bi-directional 8kHz/16kHz PCM audio over WebSocket to `/api/v1/voice/stream`.
3. **DTMF Fallback**: Support standard keypad digits (1 for Gujarati, 2 for Hindi, 3 for English, 0 for Human Escalation).

---

## 7. High Availability & Disaster Recovery
- **FAISS Index Persistence**: Store FAISS vector index files (`gsssb_index.faiss`, `gsssb_metadata.json`) in persistent block storage or S3/MinIO bucket.
- **Database Backup**: Automated daily snapshot of PostgreSQL database.
- **Audit Compliance**: Audit logs in `audit_logs` table are append-only to satisfy government record compliance.
