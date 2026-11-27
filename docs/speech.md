# Multilingual Speech Services (STT & TTS) Manual

## 1. Overview
The speech layer provides full-duplex voice input and output for Gujarati, Hindi, and English.

```mermaid
flowchart TD
    MIC[Browser Microphone / Telephony Audio] --> AUDIO_IN[16kHz Mono WAV / WebM Buffer]
    AUDIO_IN --> STT[Faster-Whisper Multilingual STT]
    STT --> LANG_DEC[Language Token Detection]
    LANG_DEC --> RAG_PIPELINE[RAG + Conversation Engine]
    RAG_PIPELINE --> TEXT_OUT[Grounded Response Text]
    TEXT_OUT --> TTS[Microsoft Edge-TTS Neural Voice Service]
    TTS --> AUDIO_OUT[MP3 Audio Buffer / Base64 Stream]
    AUDIO_OUT --> PLAYBACK[Web Audio / Telephony SIP Speaker]
```

---

## 2. Speech-to-Text (STT)

### 2.1 Engine Architecture
- **Model**: `Faster-Whisper` with CTranslate2 backend (`base` or `small` multilingual model).
- **Inference Mode**: Int8 quantization on CPU with Voice Activity Detection (VAD) filtering.
- **Audio Pre-processing**: 16kHz mono audio normalization, silence trimming, and noise suppression.

### 2.2 Error Handling & Fallbacks
- Returns structured `STTResult` indicating empty audio, confidence score, and language probability.
- Never crashes on background noise, microphone cut-offs, or silent audio buffers.

---

## 3. Text-to-Speech (TTS)

### 3.1 Neural Voice Models
- **Gujarati**: `gu-IN-DhwaniNeural` (Natural Gujarati inflection)
- **Hindi**: `hi-IN-SwaraNeural` (Clear standard Hindi)
- **English**: `en-IN-NeerjaNeural` (Indian English accent)
- **Fallback Engine**: `gTTS` (Google TTS fallback if Edge-TTS network endpoint is unreachable).

### 3.2 Speech Synthesis Options
- Configurable playback speed ($0.8\times$ to $1.2\times$).
- Direct Base64 audio stream payload to minimize network roundtrips.

---

## 4. API Endpoints

### 4.1 Transcribe Speech
`POST /api/v1/voice/transcribe`
- Input: `multipart/form-data` with `file` (.wav/.mp3) and optional `language` hint.
- Output: `{ transcript: "...", detected_language: "gu", confidence: 0.96 }`

### 4.2 Synthesize Speech
`POST /api/v1/voice/synthesize`
- Input: `{ text: "...", language: "gu", speed: 1.0 }`
- Output: `{ audio_base64: "...", content_type: "audio/mp3", duration_seconds: 2.4 }`

### 4.3 Full Voice Pipeline
`POST /api/v1/voice/process`
- Executes `Audio -> STT -> Language -> Intent -> Context -> RAG -> LLM -> TTS -> Audio` in a single async turn.
