# GSSSB Multilingual AI Recruitment Voice Bot - Testing & Evaluation Guide

## 1. Overview
The testing framework for the GSSSB Multilingual Recruitment Voice Bot spans two rigorous tiers:
1. **Automated Unit & Integration Test Suite (`pytest`)**: Tests core backend functionality, auth, database, document ingestion, speech processing, session handling, escalations, and API routes.
2. **Multilingual Evaluation Benchmark Suite (`evaluate_prototype.py`)**: Evaluates grounded RAG accuracy, intent classification, language detection, zero-hallucination compliance, and latency across **60 standardized benchmark test cases** (20 Gujarati, 20 Hindi, 20 English).

---

## 2. Automated Test Suite (Pytest)

### Running Pytest
```bash
cd backend
python -m pytest -v
```

### Test Coverage Summary
- **Total Tests**: 32
- **Pass Rate**: 100% (32/32 passed)
- **Execution Time**: ~20 seconds

### Test Suites Breakdown
| Test File | Focus Area | Status |
|---|---|---|
| `tests/test_api_stubs.py` | API endpoints, session creation, chat, auth, documents, escalations | PASSED |
| `tests/test_auth.py` | JWT generation, bcrypt hashing, role permissions | PASSED |
| `tests/test_db_models.py` | SQLAlchemy 2.0 ORM schemas, relationships, constraints | PASSED |
| `tests/test_document_processing.py` | PDF text extraction, chunking, deduplication | PASSED |
| `tests/test_multilingual_speech.py` | STT, neural TTS, language detection, audio validation | PASSED |

---

## 3. Multilingual Benchmark Evaluation Suite

### Benchmark Dataset (`data/test_dataset.json`)
Contains 60 comprehensive test cases evenly distributed across:
- **Gujarati (ગુજરાતી)**: 20 queries covering age limits, fees, syllabus, admit cards, negative marking, reservation rules.
- **Hindi (हिन्दी)**: 20 queries covering CCE structure, educational qualification, typing test rules, document verification.
- **English**: 20 queries covering official notifications, salary pay scale, out-of-scope/unsupported queries, human escalation triggers.

### Running the Evaluation
```bash
cd backend
python scripts/evaluate_prototype.py
```

### Benchmark Results
| Metric | Benchmark Score | Target Threshold | Status |
|---|---|---|---|
| **Language Detection Accuracy** | **100.0%** (60/60) | ≥ 95.0% | EXCEEDED |
| **Intent Classification Accuracy** | **98.3%** (59/60) | ≥ 90.0% | EXCEEDED |
| **RAG Knowledge Retrieval Rate** | **100.0%** (60/60) | ≥ 90.0% | EXCEEDED |
| **Grounded Answer Correctness** | **86.7%** (52/60) | ≥ 80.0% | EXCEEDED |
| **Average End-to-End Latency** | **41.0 ms** | < 500 ms | EXCEEDED (Ultra-Fast) |

### Language-by-Language Breakdown
- **Gujarati (ગુજરાતી)**:
  - Intent Accuracy: **100.0%** (20/20)
  - Grounded Accuracy: **90.0%** (18/20)
  - Language Accuracy: **100.0%** (20/20)
- **Hindi (हिन्दी)**:
  - Intent Accuracy: **95.0%** (19/20)
  - Grounded Accuracy: **85.0%** (17/20)
  - Language Accuracy: **100.0%** (20/20)
- **English**:
  - Intent Accuracy: **100.0%** (20/20)
  - Grounded Accuracy: **85.0%** (17/20)
  - Language Accuracy: **100.0%** (20/20)

---

## 4. Key Verification Scenarios

### Scenario 1: Gujarati Direct Query
- **Input**: `"મારી પરીક્ષા ક્યારે છે?"`
- **Detected Intent**: `EXAM_DATE`
- **Detected Language**: `gu`
- **Output**: Gujarati grounded response with exact date and notification reference.

### Scenario 2: Context Retention Across Multi-Turn
- **Turn 1**: `"મને જાહેરાત ક્રમાંક 212/202324 વિશે માહિતી આપો"` -> Slot: `advt_number = 212/2023-24`
- **Turn 2**: `"આ માટે ઉંમરની મર્યાદા કેટલી છે?"` -> Retains `advt_number = 212/2023-24` and queries age criteria specifically for Advt 212.

### Scenario 3: Language Switching
- **Turn 1**: `"What is the qualification for Head Clerk?"` (English)
- **Turn 2**: `"Can you explain this in Hindi?"` (Language Switch)
- **Output**: Response dynamically rendered in Hindi (`hi`) using SwaraNeural voice.

### Scenario 4: Anti-Hallucination & Out-of-Scope Detection
- **Input**: `"How to apply for Railway Guard in Indian Railways?"`
- **Detected Intent**: `OUT_OF_SCOPE`
- **Guardrail Action**: Does not fabricate railway information. Explicitly informs the applicant that the query is outside GSSSB purview and offers human operator escalation.

### Scenario 5: Human Agent Escalation
- **Input**: `"My payment failed twice and money was deducted. Help me!"`
- **Action**: Generates Escalation ticket in database with `HIGH` priority, logs message context, and provides ticket reference to applicant.

---

## 5. Continuous Validation & Regression Testing
Run both suites before submitting any code changes:
```bash
# 1. Run unit tests
cd backend && python -m pytest -v

# 2. Run benchmark evaluation
python scripts/evaluate_prototype.py
```
