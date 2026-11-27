# GSSSB Multilingual RAG Architecture & Vector Indexing Manual

## 1. Overview
The Retrieval-Augmented Generation (RAG) system grounds all AI responses strictly in official Gujarat Subordinate Service Selection Board (GSSSB) recruitment documents across **Gujarati (ગુજરાતી), Hindi (हिन्दी), and English**.

---

## 2. Document Processing Pipeline

```mermaid
flowchart LR
    PDF[Official / Demo PDF] --> EXTRACT[PyMuPDF / pypdf Parser]
    EXTRACT --> CLEAN[Text Normalization & Cleanser]
    CLEAN --> CHUNK[Semantic Section Chunker]
    CHUNK --> EMBED[Multilingual Sentence-Transformers]
    EMBED --> FAISS[(FAISS Vector Database)]
    FAISS --> META[(JSON Metadata Store)]
```

### 2.1 PDF Parsing & Heading Identification
- **Engine**: PyMuPDF (`fitz`) with automatic fallback to `pypdf`.
- **Heading Identification**: Scans multilingual regex patterns for Gujarati (`લાયકાત`, `વયમર્યાદા`, `પરીક્ષા પદ્ધતિ`, `સિલેબસ`), Hindi (`पात्रता`, `आयु सीमा`, `पाठ्यक्रम`), and English (`Eligibility`, `Age Limit`, `Syllabus`, `Application Fee`).

### 2.2 Semantic Chunking
- **Chunk Size**: ~600 characters with 100 character contextual overlap.
- **Metadata Preservation**: Every chunk maintains document ID, advertisement number, page number, section heading, category, and demo data flag.

```json
{
  "document_id": "doc-212",
  "advertisement_number": "212/2025-26",
  "category": "ADVERTISEMENT",
  "page_number": 1,
  "section": "Educational Qualification",
  "is_demo_data": true,
  "chunk_text": "Candidates must possess a Bachelor's Degree in any discipline..."
}
```

---

## 3. Multilingual Embedding & FAISS Vector Store

### 3.1 Embedding Model
- **Primary Model**: `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` (384-dimensional dense vectors).
- **Cross-Lingual Matching**: Maps queries in Gujarati, Hindi, and English into the same shared semantic embedding space.
- **Normalization**: Vectors are $L_2$-normalized to enable exact cosine similarity via FAISS Inner Product (`IndexFlatIP`).

### 3.2 Vector Search with Metadata Filtering
```python
results = vector_store.search(
    query="વયમર્યાદા કેટલી છે?",
    top_k=4,
    min_score=0.20,
    advertisement_number="212/2025-26"
)
```

---

## 4. Anti-Hallucination Guardrails & Grounding

1. **Strict Context Window**: Only retrieved chunks above similarity threshold ($0.20$) are passed to the prompt.
2. **Zero-Shot Temperature**: LLM generation temperature is set to $0.0$.
3. **Out-of-Scope Fallback**: If no relevant chunks exist in the knowledge base, the bot explicitly responds that official verified information is unavailable and proposes escalation to a human agent.

---

## 5. Re-Indexing & Knowledge Base Administration

To re-index all documents via CLI:
```bash
python scripts/seed_knowledge_base.py
```
Or via Admin Dashboard API:
```bash
POST /api/v1/documents/{document_id}/index
```
