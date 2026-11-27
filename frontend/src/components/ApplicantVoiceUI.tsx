import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  RotateCcw,
  BookOpen,
  AlertCircle,
  HelpCircle,
  PhoneCall,
  ChevronDown,
  ChevronUp,
  FileText,
  Landmark,
  Bot,
  User,
  ArrowRight,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { ChatMessage, Language, RetrievedSource, VoiceProcessResponse } from '../types';
import { VoiceDialogueStage, StageMode } from './VoiceDialogueStage';

type UIState =
  | 'READY'
  | 'LISTENING'
  | 'PROCESSING'
  | 'SEARCHING'
  | 'GENERATING'
  | 'SPEAKING'
  | 'ERROR';

const VOICE_NAMES: Record<Language, { label: string; voiceName: string; flag: string }> = {
  gu: { label: 'ગુજરાતી', voiceName: 'Dhwani (ગુજરાતી)', flag: '🇮🇳' },
  hi: { label: 'हिन्दी', voiceName: 'Swara (हिन्दी)', flag: '🇮🇳' },
  en: { label: 'English', voiceName: 'Neerja (English)', flag: '🇮🇳' },
};

const FAQ_CATEGORIES: Record<Language, { category: string; questions: string[] }[]> = {
  gu: [
    {
      category: 'ભરતી જાહેરાતો & વયમર્યાદા',
      questions: [
        'જાહેરાત 212 માટે વયમર્યાદા શું છે?',
        'જુનિયર ક્લાર્ક માટે શૈક્ષણિક લાયકાત શું જોઈએ?',
        'સબ-એકાઉન્ટન્ટ (Advt 213) ની વિગતો આપો.',
      ],
    },
    {
      category: 'પરીક્ષા પદ્ધતિ & નિયમો',
      questions: [
        'CCE પરીક્ષાનો સિલેબસ અને નેગેટિવ માર્કિંગ જણાવો.',
        'ઓનલાઇન અરજી કરવાની છેલ્લી તારીખ કઈ છે?',
        'બિન-અનામત વર્ગ માટે પરીક્ષા ફી કેટલી છે?',
      ],
    },
  ],
  hi: [
    {
      category: 'विज्ञापन एवं आयु सीमा',
      questions: [
        'विज्ञापन क्रमांक 212 के लिए आयु सीमा क्या है?',
        'सब-अकाउंटेंट पद के लिए क्या योग्यता होनी चाहिए?',
        'आवेदन करने की अंतिम तारीख क्या है?',
      ],
    },
    {
      category: 'परीक्षा प्रारूप व सिलेबस',
      questions: [
        'प्रारंभिक परीक्षा में नेगेटिव मार्किंग कितनी होगी?',
        'CCE परीक्षा का प्रारूप और सिलेबस क्या है?',
        'कॉल लेटर कब और कैसे डाउनलोड करें?',
      ],
    },
  ],
  en: [
    {
      category: 'Advertisements & Eligibility',
      questions: [
        'What is the age limit for Advertisement 212?',
        'What is the educational qualification for Junior Clerk?',
        'Give details of Sub-Accountant post (Advt 213).',
      ],
    },
    {
      category: 'Exam Scheme & Syllabus',
      questions: [
        'What is the CCE preliminary exam pattern and syllabus?',
        'What is the last date to apply online on OJAS?',
        'What is the examination fee for General category?',
      ],
    },
  ],
};

const QUICK_CHIPS: Record<Language, { label: string; query: string; icon: string }[]> = {
  gu: [
    { label: 'વયમર્યાદા (212)', query: 'જાહેરાત 212 માટે વયમર્યાદા શું છે?', icon: '🎯' },
    { label: 'ક્લાર્ક લાયકાત', query: 'જુનિયર ક્લાર્ક માટે શૈક્ષણિક લાયકાત શું જોઈએ?', icon: '🎓' },
    { label: 'CCE સિલેબસ', query: 'CCE પરીક્ષાનો સિલેબસ અને નેગેટિવ માર્કિંગ જણાવો.', icon: '📑' },
    { label: 'છેલ્લી તારીખ', query: 'ઓનલાઇન અરજી કરવાની છેલ્લી તારીખ કઈ છે?', icon: '📅' },
    { label: 'પરીક્ષા ફી', query: 'બિન-અનામત વર્ગ માટે પરીક્ષા ફી કેટલી છે?', icon: '💳' },
  ],
  hi: [
    { label: 'आयु सीमा (212)', query: 'विज्ञापन क्रमांक 212 के लिए आयु सीमा क्या है?', icon: '🎯' },
    { label: 'शैक्षणिक योग्यता', query: 'सब-अकाउंटेंट पद के लिए क्या योग्यता होनी चाहिए?', icon: '🎓' },
    { label: 'CCE सिलेबस', query: 'CCE परीक्षा का प्रारूप और सिलेबस क्या है?', icon: '📑' },
    { label: 'अंतिम तारीख', query: 'आवेदन करने की अंतिम तारीख क्या है?', icon: '📅' },
    { label: 'परीक्षा फीस', query: 'सामान्य / अनारक्षित वर्ग के लिए परीक्षा शुल्क कितना है?', icon: '💳' },
  ],
  en: [
    { label: 'Age Limit (212)', query: 'What is the age limit for Advertisement 212?', icon: '🎯' },
    { label: 'Clerk Eligibility', query: 'What is the educational qualification for Junior Clerk?', icon: '🎓' },
    { label: 'CCE Syllabus', query: 'What is the CCE preliminary exam pattern and syllabus?', icon: '📑' },
    { label: 'Last Date OJAS', query: 'What is the last date to apply online on OJAS?', icon: '📅' },
    { label: 'Exam Fee', query: 'What is the examination fee for General category?', icon: '💳' },
  ],
};

export const ApplicantVoiceUI: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [uiState, setUiState] = useState<UIState>('READY');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);
  const [isEscalated, setIsEscalated] = useState(false);
  const [activeFaqTab, setActiveFaqTab] = useState<number>(0);
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<Record<string, 'UP' | 'DOWN'>>({});
  const [visualStageOverride, setVisualStageOverride] = useState<'HUMAN_SENDING' | 'ROBOT_SPEAKING' | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const timerIntervalRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>('');
  const visualTimerRef = useRef<any>(null);

  const triggerVisualPhase = (phase: 'HUMAN_SENDING' | 'ROBOT_SPEAKING' | null, durationMs?: number) => {
    if (visualTimerRef.current) {
      clearTimeout(visualTimerRef.current);
      visualTimerRef.current = null;
    }
    setVisualStageOverride(phase);
    if (phase && durationMs) {
      visualTimerRef.current = setTimeout(() => {
        setVisualStageOverride(null);
      }, durationMs);
    }
  };

  useEffect(() => {
    initSession(language);
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, uiState]);

  const initSession = async (lang: Language) => {
    try {
      setUiState('PROCESSING');
      setErrorMessage(null);
      const res = await api.startSession('WEB_VOICE', lang);
      if (res.data) {
        setSessionId(res.data.session_id);
        setConversationId(res.data.conversation_id);
        setLanguage(res.data.preferred_language);
        setMessages([
          {
            id: 'init-1',
            sender_type: 'ASSISTANT',
            text_content: res.data.greeting_message,
            detected_language: lang,
            intent: 'GREETING',
            confidence_score: 1.0,
            created_at: new Date().toISOString(),
          },
        ]);
        setUiState('READY');
      }
    } catch (err: any) {
      setErrorMessage(
        err.message || 'Connecting to backend... Please ensure the backend server is running on port 8001.'
      );
      setUiState('ERROR');
    }
  };

  const handleLanguageSwitch = async (newLang: Language) => {
    setLanguage(newLang);
    setActiveFaqTab(0);
    if (!sessionId) {
      initSession(newLang);
      return;
    }

    const switchPrompt =
      newLang === 'gu'
        ? 'કૃપા કરીને હવે ગુજરાતીમાં વાત કરો.'
        : newLang === 'hi'
        ? 'कृपया अब हिंदी में बात करें।'
        : 'Please speak in English now.';

    await handleSendMessage(switchPrompt, newLang);
  };

  // Audio Playback
  const playAudio = (b64: string, messageId?: string) => {
    try {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      const audioUrl = `data:audio/mp3;base64,${b64}`;
      const audio = new Audio(audioUrl);
      audioElementRef.current = audio;

      setUiState('SPEAKING');
      setIsPlayingAudio(true);
      triggerVisualPhase(null);
      if (messageId) setCurrentlyPlayingId(messageId);

      audio.onended = () => {
        setIsPlayingAudio(false);
        setCurrentlyPlayingId(null);
        setUiState('READY');
      };

      audio.onerror = () => {
        setIsPlayingAudio(false);
        setCurrentlyPlayingId(null);
        setUiState('READY');
        triggerVisualPhase('ROBOT_SPEAKING', 2200);
      };

      audio.play().catch((e) => {
        console.warn('Audio auto-play prevented:', e);
        setIsPlayingAudio(false);
        setCurrentlyPlayingId(null);
        setUiState('READY');
        triggerVisualPhase('ROBOT_SPEAKING', 2200);
      });
    } catch (e) {
      setIsPlayingAudio(false);
      setCurrentlyPlayingId(null);
      setUiState('READY');
    }
  };

  const stopAudio = () => {
    triggerVisualPhase(null);
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      setIsPlayingAudio(false);
      setCurrentlyPlayingId(null);
      setUiState('READY');
    }
  };

  // Play audio for a specific assistant message
  const handlePlayMessageAudio = async (msg: ChatMessage) => {
    if (isPlayingAudio && currentlyPlayingId === msg.id) {
      stopAudio();
      return;
    }

    try {
      setUiState('GENERATING');
      const ttsRes = await api.synthesizeSpeech(msg.text_content, msg.detected_language || language);
      if (ttsRes.data?.audio_base64) {
        playAudio(ttsRes.data.audio_base64, msg.id);
      } else {
        setUiState('READY');
      }
    } catch {
      setUiState('READY');
    }
  };

  // Copy message text to clipboard
  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Toggle feedback
  const handleFeedback = (id: string, type: 'UP' | 'DOWN') => {
    setFeedbackState((prev) => ({
      ...prev,
      [id]: prev[id] === type ? undefined! : type,
    }));
  };

  // Voice Recording via Web Audio API & Speech Recognition (Gemini AI Dictation)
  const startRecording = async () => {
    setErrorMessage(null);
    stopAudio();
    liveTranscriptRef.current = '';
    setLiveTranscript('');

    // Initialize Web Speech Recognition if supported by browser for live speech capture
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
        
        recognition.onresult = (event: any) => {
          let transcriptText = '';
          for (let i = 0; i < event.results.length; ++i) {
            transcriptText += event.results[i][0].transcript + ' ';
          }
          const cleaned = transcriptText.trim();
          if (cleaned) {
            liveTranscriptRef.current = cleaned;
            setLiveTranscript(cleaned);
            setInputText(cleaned); // Gemini AI live speech-to-text typing
          }
        };

        recognition.onerror = (e: any) => {
          console.warn('Live SpeechRecognition notice:', e.error);
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (recErr) {
        console.warn('SpeechRecognition startup error:', recErr);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      }

      const recorderOptions: MediaRecorderOptions = mimeType ? { mimeType } : {};
      const mediaRecorder = new MediaRecorder(stream, recorderOptions);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const selectedType = mediaRecorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: selectedType });
        stream.getTracks().forEach((track) => track.stop());
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        setRecordingSeconds(0);

        const capturedLiveText = liveTranscriptRef.current.trim();
        if (capturedLiveText) {
          // Immediately convert live spoken text into a chatbot message turn
          setLiveTranscript('');
          setInputText('');
          await handleSendMessage(capturedLiveText);
        } else if (audioBlob.size > 300) {
          // Fallback to backend Whisper audio processing
          await handleVoiceSubmit(audioBlob);
        } else {
          setUiState('READY');
          setErrorMessage('No speech detected. Please speak clearly into your microphone.');
        }
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setUiState('LISTENING');
      setRecordingSeconds(0);
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setErrorMessage(
        'Microphone access was denied or is unavailable. You can type your query in the chat box on the right.'
      );
      setUiState('READY');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setUiState('PROCESSING');
    }
  };

  // Handle Voice Input submission
  const handleVoiceSubmit = async (audioBlob: Blob) => {
    if (!sessionId) return;
    setUiState('SEARCHING');

    try {
      const res = await api.processVoice(audioBlob, sessionId, language);
      const data: VoiceProcessResponse = res.data;

      // Extract spoken voice query from backend STT or live speech recognition
      const rawTranscript = data.transcript && !data.transcript.startsWith('(') ? data.transcript : '';
      const fallbackTranscript = liveTranscriptRef.current.trim();
      const userSpokenQuery = rawTranscript || fallbackTranscript || (
        data.transcript && !data.transcript.includes('Inaudible')
          ? data.transcript
          : language === 'gu'
          ? '🎙️ [અવાજ પ્રશ્ન બોલવામાં આવ્યો]'
          : language === 'hi'
          ? '🎙️ [ध्वनि प्रश्न बोला गया]'
          : '🎙️ [Spoken Voice Question]'
      );

      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sender_type: 'USER',
        text_content: userSpokenQuery,
        detected_language: data.detected_language || language,
        intent: data.intent,
        confidence_score: data.confidence_score,
        created_at: new Date().toISOString(),
      };

      const assistantMsgId = `assistant-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        sender_type: 'ASSISTANT',
        text_content: data.response_text,
        detected_language: data.detected_language || language,
        intent: data.intent,
        confidence_score: data.confidence_score,
        retrieved_sources: data.sources,
        response_time_ms: data.total_latency_ms,
        created_at: new Date().toISOString(),
      };

      // Always show the user's spoken voice query followed by assistant response in the chatbot
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setLanguage(data.detected_language || language);

      if (data.is_escalated) {
        setIsEscalated(true);
      }

      if (data.audio_base64) {
        playAudio(data.audio_base64, assistantMsgId);
      } else {
        setUiState('READY');
        triggerVisualPhase('ROBOT_SPEAKING', 2200);
      }
    } catch (err: any) {
      if (liveTranscriptRef.current.trim()) {
        await handleSendMessage(liveTranscriptRef.current.trim());
      } else {
        triggerVisualPhase(null);
        setErrorMessage(err.message || 'Error processing speech turn.');
        setUiState('READY');
      }
    }
  };

  // Handle Text Query submission
  const handleSendMessage = async (textToSend?: string, overrideLang?: Language) => {
    const text = textToSend || inputText;
    if (!text.trim() || !sessionId) return;

    const currentLang = overrideLang || language;
    const sendStartedAt = Date.now();
    setInputText('');
    setLiveTranscript('');
    setErrorMessage(null);
    stopAudio();
    setUiState('SEARCHING');
    triggerVisualPhase('HUMAN_SENDING');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'USER',
      text_content: text.trim(),
      detected_language: currentLang,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await api.sendChatMessage(sessionId, text.trim(), currentLang);
      const data = res.data;

      const assistantMsgId = `assistant-${Date.now()}`;
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        sender_type: 'ASSISTANT',
        text_content: data.response_text,
        detected_language: data.detected_language,
        intent: data.intent,
        confidence_score: data.confidence_score,
        retrieved_sources: data.sources,
        response_time_ms: data.response_time_ms,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setLanguage(data.detected_language || currentLang);

      if (data.is_escalated) {
        setIsEscalated(true);
      }

      // Ensure the User -> Robot sending animation is visible briefly even on fast (<50ms) replies
      const elapsedMs = Date.now() - sendStartedAt;
      if (elapsedMs < 600) {
        await new Promise((resolve) => setTimeout(resolve, 600 - elapsedMs));
      }

      triggerVisualPhase(null);
      setUiState('GENERATING');
      try {
        const ttsRes = await api.synthesizeSpeech(data.response_text, data.detected_language);
        if (ttsRes.data?.audio_base64) {
          playAudio(ttsRes.data.audio_base64, assistantMsgId);
        } else {
          setUiState('READY');
          triggerVisualPhase('ROBOT_SPEAKING', 2200);
        }
      } catch {
        setUiState('READY');
        triggerVisualPhase('ROBOT_SPEAKING', 2200);
      }
    } catch (err: any) {
      triggerVisualPhase(null);
      setErrorMessage(err.message || 'Error communicating with assistant.');
      setUiState('READY');
    }
  };

  // Manual Trigger Human Escalation
  const handleTriggerEscalation = async () => {
    if (!sessionId) return;
    try {
      const lastUserMsg =
        [...messages].reverse().find((m) => m.sender_type === 'USER')?.text_content ||
        'Applicant requested manual helpdesk.';
      await api.createEscalation({
        conversation_id: conversationId || sessionId,
        call_id: sessionId,
        reason: 'USER_REQUEST',
        priority: 'HIGH',
        user_query_summary: lastUserMsg,
      });

      setIsEscalated(true);

      const escalationNotice: ChatMessage = {
        id: `esc-${Date.now()}`,
        sender_type: 'ASSISTANT',
        text_content:
          language === 'gu'
            ? 'તમારી કોલ હેલ્પડેસ્ક અધિકારી (Human Operator) સાથે જોડવામાં આવી છે. અધિકારી ટૂંક સમયમાં તમારો સંપર્ક કરશે.'
            : language === 'hi'
            ? 'आपकी कॉल ग्राहक सहायता अधिकारी (Human Operator) को स्थानांतरित कर दी गई है। कृपया प्रतीक्षा करें।'
            : 'Your request has been escalated to a human recruitment support operator. An agent will assist you shortly.',
        detected_language: language,
        intent: 'HUMAN_ESCALATION',
        confidence_score: 1.0,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, escalationNotice]);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit escalation.');
    }
  };

  // Filtered FAQ questions based on search input
  const allCurrentQuestions = FAQ_CATEGORIES[language][activeFaqTab]?.questions || [];
  const filteredQuestions = faqSearchQuery.trim()
    ? FAQ_CATEGORIES[language]
        .flatMap((c) => c.questions)
        .filter((q) => q.toLowerCase().includes(faqSearchQuery.toLowerCase()))
    : allCurrentQuestions;

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-5">
      {/* Main Grid: Left Column (Voice + FAQ) & Right Column (Main Chatbot) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* =========================================================================
            LEFT COLUMN (≈ 38% width / lg:col-span-5): MINIMIZED VOICE PORTAL + FAQ
            ========================================================================= */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* 1. TOP LEFT CARD: CANDIDATE VOICE PORTAL (PREMIUM AI VOICE ASSISTANT) */}
          <div className="voice-portal-card p-5 flex flex-col justify-between shadow-xs">
            {/* Card Header & Language Selector */}
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE6F2]/70">
                {/* Header Title & Icon */}
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#EAF3FF] border border-[#DBEAFE] flex items-center justify-center text-[#2563EB] shadow-xs shrink-0">
                    <Mic className="w-4.5 h-4.5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h2 className="text-[18px] sm:text-[19px] font-bold text-[#0F172A] tracking-tight leading-tight">
                      Candidate <span className="text-[#2563EB]">Voice</span> Portal
                    </h2>
                    <p className="text-xs text-[#64748B] font-normal leading-tight mt-0.5">
                      Ask recruitment inquiries using natural speech
                    </p>
                  </div>
                </div>

                {/* Segmented Language Selector */}
                <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-xl border border-[#CBD5E1] shrink-0">
                  {(['gu', 'hi', 'en'] as Language[]).map((langKey) => {
                    const isSel = language === langKey;
                    const item = VOICE_NAMES[langKey];
                    return (
                      <button
                        key={langKey}
                        onClick={() => handleLanguageSwitch(langKey)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#2563EB] text-white shadow-xs font-bold'
                            : 'bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFD] border border-transparent hover:border-[#E2E8F0]'
                        }`}
                        title={item.voiceName}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive User <-> Voice Stream <-> AI Robot Animation Stage */}
              <VoiceDialogueStage
                mode={
                  (isRecording
                    ? 'HUMAN_SPEAKING'
                    : visualStageOverride === 'HUMAN_SENDING' || uiState === 'PROCESSING' || uiState === 'SEARCHING'
                    ? 'HUMAN_SENDING'
                    : isPlayingAudio ||
                      visualStageOverride === 'ROBOT_SPEAKING' ||
                      uiState === 'SPEAKING' ||
                      uiState === 'GENERATING'
                    ? 'ROBOT_SPEAKING'
                    : uiState === 'ERROR'
                    ? 'ERROR'
                    : 'IDLE') as StageMode
                }
                language={language}
                isRecording={isRecording}
                isPlayingAudio={isPlayingAudio || visualStageOverride === 'ROBOT_SPEAKING'}
                isBusy={uiState === 'PROCESSING' || uiState === 'SEARCHING' || uiState === 'GENERATING'}
                recordingSeconds={recordingSeconds}
                liveTranscript={liveTranscript}
                voiceName={VOICE_NAMES[language].voiceName}
                onToggleRecording={isRecording ? stopRecording : startRecording}
                onStopAudio={stopAudio}
              />
            </div>

            {/* Support Escalation Action */}
            <div className="mt-3.5 pt-3 border-t border-[#DCE6F2]">
              <button
                onClick={handleTriggerEscalation}
                disabled={isEscalated}
                className="btn-escalate-voice group"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] shrink-0">
                    <PhoneCall className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-[#0F172A] group-hover:text-[#1D4ED8]">
                    {isEscalated
                      ? language === 'gu'
                        ? 'અધિકારીને મોકલેલ છે (Escalated)'
                        : 'Escalated to Support Officer'
                      : language === 'gu'
                      ? 'હેલ્પડેસ્ક અધિકારી સાથે જોડાઓ'
                      : language === 'hi'
                      ? 'सहायता अधिकारी से संपर्क करें'
                      : 'Escalate to Support Officer'}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#93C5FD] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>

          {/* 2. BOTTOM LEFT CARD: FREQUENTLY ASKED QUESTIONS (COMPACT & MINIMIZED) */}
          <div className="white-card p-4 flex flex-col shadow-xs">
            {/* FAQ Header */}
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-md bg-[#FFFBEB] text-[#D97706] flex items-center justify-center font-bold border border-[#FDE68A] shadow-xs">
                  <HelpCircle className="w-3.5 h-3.5 text-[#D97706]" />
                </div>
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#0C2340] tracking-tight leading-tight">
                    <span className="text-[#D97706]">Frequently Asked</span> Questions
                  </h3>
                  <p className="text-[11px] text-[#64748B] leading-tight">
                    Click any question to query assistant
                  </p>
                </div>
              </div>

              {/* Category Tab Switcher */}
              <div className="flex items-center gap-0.5 bg-[#F1F5F9] p-0.5 rounded-lg border border-[#CBD5E1]">
                {FAQ_CATEGORIES[language].map((cat, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveFaqTab(idx);
                      setFaqSearchQuery('');
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                      activeFaqTab === idx && !faqSearchQuery
                        ? 'bg-white text-[#1D63FF] border border-[#CBD5E1] shadow-xs font-bold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {idx === 0
                      ? language === 'gu'
                        ? 'જાહેરાતો'
                        : language === 'hi'
                        ? 'विज्ञापन'
                        : 'Eligibility'
                      : language === 'gu'
                      ? 'પરીક્ષા'
                      : language === 'hi'
                      ? 'परीक्षा'
                      : 'Exam'}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Search Filter */}
            <div className="mb-2 relative">
              <input
                type="text"
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                placeholder={
                  language === 'gu'
                    ? 'પ્રશ્નો શોધો (દા.ત. વયમર્યાદા, ફી, લાયકાત)...'
                    : language === 'hi'
                    ? 'प्रश्न खोजें (उदा. आयु सीमा, फीस, योग्यता)...'
                    : 'Search questions (e.g. age, syllabus, fee)...'
                }
                className="form-input text-xs py-1.5 pl-7 pr-2"
              />
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2 top-1/2 -translate-y-1/2" />
            </div>

            {/* Questions List */}
            <div className="flex flex-col gap-1.5">
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-3 text-xs text-[#94A3B8]">
                  No matching recruitment questions found.
                </div>
              ) : (
                filteredQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    disabled={uiState === 'SEARCHING' || uiState === 'GENERATING'}
                    className="faq-item group py-1.5 px-2.5 cursor-pointer"
                  >
                    <span className="truncate text-[#0F172A] group-hover:text-[#1D63FF] font-medium text-[12.5px]">
                      {q}
                    </span>
                    <ArrowRight className="faq-arrow w-3.5 h-3.5 text-[#64748B] flex-shrink-0 transition-all" />
                  </button>
                ))
              )}
            </div>

            <div className="mt-2.5 pt-1.5 text-center border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
              <span>Advt 212 & 213</span>
              <span className="text-[#1D63FF] font-semibold">Auto Grounded RAG</span>
            </div>
          </div>
        </div>

        {/* =========================================================================
            RIGHT COLUMN (≈ 62% width / lg:col-span-7): FIXED-SIZE RECRUITMENT CHATBOT
            ========================================================================= */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="chatbot-card p-4.5 md:p-5 flex flex-col h-[650px] max-h-[650px] overflow-hidden shadow-chatbot">
            
            {/* Chatbot Header */}
            <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[#E2E8F0] flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#1D63FF] to-[#1E40AF] text-white flex items-center justify-center shadow-xs border border-blue-600">
                  <Bot className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[17px] font-bold text-[#0C2340] tracking-tight leading-tight flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#1D63FF]" />
                      <span><span className="text-[#1D63FF]">AI</span> Recruitment Assistant</span>
                    </h2>
                    <span className="badge badge-online">ONLINE</span>
                  </div>
                  <span className="text-[12px] text-[#64748B] font-normal block">
                    GSSSB Grounded Knowledge Base • Multi-turn Dialogue
                  </span>
                </div>
              </div>

              {/* Reset Session & Language Badge */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] uppercase font-bold text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-md border border-[#CBD5E1]">
                  {language}
                </span>
                <button
                  onClick={() => initSession(language)}
                  className="msg-action-btn py-1 px-2 text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  title="Reset Conversation Session"
                >
                  <RotateCcw className="w-3 h-3 mr-1 text-[#64748B]" />
                  Reset
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-2 p-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-xs flex items-center justify-between gap-2 shadow-xs flex-shrink-0">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#DC2626]" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  onClick={() => initSession(language)}
                  className="msg-action-btn py-0.5 px-2 text-xs bg-white text-[#DC2626] border-[#FECACA] cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 inline mr-1" />
                  Retry
                </button>
              </div>
            )}

            {/* Strictly Scrollable Conversation Stream (Fixed Height Container) */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1.5 flex flex-col gap-3.5">
              {messages.map((msg) => {
                const isUser = msg.sender_type === 'USER';
                const isCurrentlyPlayingThis = isPlayingAudio && currentlyPlayingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {/* Message Bubble */}
                    <div
                      className={`max-w-[88%] p-3.5 rounded-2xl text-[14px] leading-relaxed shadow-xs ${
                        isUser
                          ? 'bg-gradient-to-r from-[#1D63FF] to-[#1E40AF] text-white rounded-br-none font-normal shadow-blue-500/20'
                          : 'bg-[#F8FAFD] border border-[#E2E8F0] text-[#0F172A] rounded-bl-none font-normal'
                      }`}
                    >
                      {/* Meta Header */}
                      <div className="flex items-center justify-between gap-3 mb-1 text-[11px] opacity-90">
                        <span className="font-semibold flex items-center gap-1.5">
                          {isUser ? (
                            <>
                              <User className="w-3.5 h-3.5 text-blue-100" />
                              <span>Applicant</span>
                            </>
                          ) : (
                            <>
                              <Landmark className="w-3.5 h-3.5 text-[#1D63FF]" />
                              <span className="text-[#0C2340] font-bold">GSSSB Official Helpdesk</span>
                            </>
                          )}
                        </span>
                        {msg.detected_language && (
                          <span
                            className={`uppercase font-mono text-[9.5px] px-1.5 py-0.2 rounded border ${
                              isUser
                                ? 'bg-[#1E40AF] text-blue-100 border-blue-400'
                                : 'bg-white text-[#475569] border-[#E2E8F0]'
                            }`}
                          >
                            {msg.detected_language}
                          </span>
                        )}
                      </div>

                      {/* Message Content */}
                      <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed">{msg.text_content}</p>

                      {/* Assistant Verification & Latency Tag */}
                      {!isUser && (msg.confidence_score || msg.response_time_ms) && (
                        <div className="flex items-center gap-2.5 mt-2.5 pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
                          {msg.confidence_score && (
                            <span className="badge badge-verified">
                              <CheckCircle2 className="w-3 h-3 text-[#059669]" />
                              VERIFIED OFFICIAL MATCH: {Math.round(msg.confidence_score * 100)}%
                            </span>
                          )}
                          {msg.response_time_ms && (
                            <span className="font-mono text-[#64748B]">
                              Response: {msg.response_time_ms}ms
                            </span>
                          )}
                        </div>
                      )}

                      {/* Message Interactive Actions (Listen, Copy, Feedback) */}
                      {!isUser && (
                        <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-[#E2E8F0]">
                          {/* Audio Speech Synthesis Play Button */}
                          <button
                            onClick={() => handlePlayMessageAudio(msg)}
                            className={`msg-action-btn ${isCurrentlyPlayingThis ? 'active' : ''}`}
                            title="Listen to official voice reading"
                          >
                            {isCurrentlyPlayingThis ? (
                              <>
                                <VolumeX className="w-3 h-3 text-[#1D63FF]" />
                                <span className="font-semibold text-[#1D63FF]">Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3 text-[#64748B]" />
                                <span>Listen</span>
                              </>
                            )}
                          </button>

                          {/* Action Cluster (Copy & Feedback) */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopyMessage(msg.id, msg.text_content)}
                              className="msg-action-btn"
                              title="Copy answer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-[#059669]" />
                                  <span className="text-[#059669] font-semibold">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-[#64748B]" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleFeedback(msg.id, 'UP')}
                              className={`msg-action-btn ${feedbackState[msg.id] === 'UP' ? 'active' : ''}`}
                              title="Helpful response"
                            >
                              <ThumbsUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleFeedback(msg.id, 'DOWN')}
                              className={`msg-action-btn ${feedbackState[msg.id] === 'DOWN' ? 'active' : ''}`}
                              title="Not helpful"
                            >
                              <ThumbsDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Official Grounded Citations Drawer */}
                    {!isUser && msg.retrieved_sources && msg.retrieved_sources.length > 0 && (
                      <div className="max-w-[88%] mt-1.5">
                        <button
                          onClick={() =>
                            setExpandedCitationId(
                              expandedCitationId === msg.id ? null : msg.id
                            )
                          }
                          className="text-xs text-[#1D63FF] hover:text-[#1E40AF] flex items-center gap-1.5 py-0.5 px-2.5 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] cursor-pointer transition-all font-semibold shadow-xs"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#1D63FF]" />
                          <span>
                            {msg.retrieved_sources.length} Official Citations
                          </span>
                          {expandedCitationId === msg.id ? (
                            <ChevronUp className="w-3.5 h-3.5 ml-1" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 ml-1" />
                          )}
                        </button>

                        {expandedCitationId === msg.id && (
                          <div className="mt-1.5 p-3 rounded-xl bg-[#F8FAFD] border border-[#E2E8F0] flex flex-col gap-1.5 text-xs shadow-xs">
                            <span className="text-[#64748B] font-bold uppercase text-[10px] tracking-wider">
                              Verified Official Grounding Sources:
                            </span>
                            {msg.retrieved_sources.map((src, sIdx) => (
                              <div
                                key={sIdx}
                                className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] flex flex-col gap-1 shadow-xs"
                              >
                                <div className="flex items-center justify-between text-[#1D63FF] font-bold">
                                  <span className="flex items-center gap-1.5 text-[12.5px]">
                                    <FileText className="w-3.5 h-3.5 text-[#1D63FF]" />
                                    {src.document_name}
                                  </span>
                                  <span className="text-[10px] text-[#64748B] font-mono bg-[#F1F5F9] px-1.5 py-0.5 rounded border border-[#CBD5E1]">
                                    Page {src.page_number}
                                  </span>
                                </div>
                                <p className="text-[#475569] text-[12px] line-clamp-3 leading-relaxed">
                                  "{src.chunk_text}"
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Neural Thinking State Animation */}
              {(uiState === 'SEARCHING' || uiState === 'PROCESSING' || uiState === 'GENERATING') && (
                <div className="flex items-start">
                  <div className="max-w-[80%] p-3 rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] text-[#0F172A] rounded-bl-none flex items-center gap-2.5 shadow-xs">
                    <div className="w-6 h-6 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-[#1D63FF]">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-semibold text-[#334155]">
                        {uiState === 'SEARCHING'
                          ? 'Searching official GSSSB notifications...'
                          : uiState === 'GENERATING'
                          ? 'Synthesizing verified response...'
                          : 'Analyzing recruitment criteria...'}
                      </span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="neural-dot"></span>
                        <span className="neural-dot"></span>
                        <span className="neural-dot"></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Speech Dictation Streaming Bubble in Chat (Gemini AI style) */}
              {isRecording && (
                <div className="flex flex-col items-end">
                  <div className="max-w-[88%] p-3.5 rounded-2xl rounded-br-none bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] border border-[#93C5FD] text-[#1E40AF] text-[14px] leading-relaxed shadow-xs flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2563EB]">
                      <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
                      <span>Applicant (Speaking...)</span>
                    </div>
                    <p className="text-[13.5px] italic text-[#0F172A] font-medium">
                      {liveTranscript || (
                        <span className="text-[#64748B]">Listening... Speak into microphone...</span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Inquiries Section */}
            <div className="py-2 overflow-x-auto flex items-center gap-1.5 border-t border-[#E2E8F0] mt-1 flex-shrink-0">
              <span className="text-[10.5px] font-bold text-[#64748B] uppercase tracking-wider flex-shrink-0">
                Quick Inquiries:
              </span>
              {QUICK_CHIPS[language].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip.query)}
                  disabled={uiState === 'SEARCHING' || uiState === 'GENERATING'}
                  className="quick-chip text-[12px] py-1 px-2.5 cursor-pointer"
                >
                  <span>{chip.icon}</span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            {/* Gemini AI Reference Text Input Form with in-bar microphone */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isRecording) {
                  stopRecording();
                } else {
                  handleSendMessage();
                }
              }}
              className="pt-2 border-t border-[#E2E8F0] flex items-center gap-2 flex-shrink-0"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isRecording
                      ? language === 'gu'
                        ? '🎙️ સાંભળી રહ્યું છે... બોલો તમારો પ્રશ્ન...'
                        : language === 'hi'
                        ? '🎙️ सुन रहा हूँ... बोलिए अपना प्रश्न...'
                        : '🎙️ Listening... Speak your question...'
                      : language === 'gu'
                      ? 'અહીં તમારો પ્રશ્ન ટાઈપ કરો અથવા માઇક દબાવો...'
                      : language === 'hi'
                      ? 'यहाँ अपना प्रश्न लिखें या माइक दबाएं...'
                      : 'Ask your recruitment question or use mic...'
                  }
                  disabled={uiState === 'SEARCHING' || uiState === 'GENERATING'}
                  className={`form-input text-[13.5px] py-2.5 px-3.5 pr-11 w-full rounded-xl transition-all ${
                    isRecording ? 'border-[#EF4444] bg-[#FEF2F2]/40 ring-2 ring-red-200 shadow-xs font-medium text-[#0F172A]' : ''
                  }`}
                />
                {/* In-bar Microphone Button (Gemini AI Dictation) */}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={uiState === 'SEARCHING' || uiState === 'GENERATING'}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all cursor-pointer ${
                    isRecording
                      ? 'bg-[#DC2626] text-white shadow-xs animate-pulse hover:bg-[#B91C1C]'
                      : 'text-[#64748B] hover:text-[#2563EB] hover:bg-[#EFF6FF]'
                  }`}
                  title={isRecording ? 'Stop listening & send to chat' : 'Voice Input (Gemini AI live speech-to-text)'}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={(!inputText.trim() && !isRecording) || uiState === 'SEARCHING' || uiState === 'GENERATING'}
                className="btn btn-primary px-4 py-2.5 flex items-center gap-1.5 rounded-xl font-semibold text-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isRecording ? 'Send' : 'Submit'}</span>
              </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ApplicantVoiceUI;
