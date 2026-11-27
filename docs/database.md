# Database Schema & Relational Data Architecture

## 1. Overview
The persistence layer uses SQLite with SQLAlchemy 2.0 ORM with a production-ready migration path to PostgreSQL.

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
        string email UK
        string hashed_password
        string full_name
        string role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    CallSession {
        string id PK
        string session_token UK
        string channel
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
        string resolution_status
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
        string file_hash UK
        string status
        boolean is_demo_data
        string document_date
        json metadata_json
        datetime created_at
        datetime updated_at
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
        datetime created_at
    }

    Escalation {
        string id PK
        string conversation_id FK
        string call_id FK
        string reason
        string status
        string priority
        string assigned_agent
        text agent_notes
        text user_query_summary
        datetime created_at
        datetime resolved_at
    }

    AuditLog {
        string id PK
        string admin_id FK
        string action
        string target_entity
        string target_id
        string ip_address
        string user_agent
        json details
        datetime timestamp
    }
```

---

## 2. Table Schemas & Relationships

1. **`admin_users`**: Administrative credentials, roles (`SUPER_ADMIN`, `CALL_CENTER_AGENT`, `AUDITOR`).
2. **`call_sessions`**: Inbound telephony/web voice call records with durations and language tokens.
3. **`conversations`**: Multi-turn conversation states, active slot context, and resolution status.
4. **`messages`**: Full dialogue history with turn latency, grounded intent, and retrieved sources.
5. **`documents`**: PDF document metadata, cryptographic SHA-256 hash, and status.
6. **`document_chunks`**: Fine-grained text chunks with section headers and FAISS embedding pointers.
7. **`escalations`**: Human helpdesk queue with priority, assignment, and resolution notes.
8. **`audit_logs`**: Security audit trail of all administrative actions.
