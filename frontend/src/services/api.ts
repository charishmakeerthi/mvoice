import {
  AnalyticsSummary,
  AuditLogItem,
  CallSessionItem,
  ChatMessage,
  ChatResponse,
  DocumentItem,
  EscalationItem,
  IntentCount,
  Language,
  LanguageDistribution,
  OverviewMetrics,
  VoiceProcessResponse,
} from '../types';

const API_BASE = '/api/v1';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('gsssb_admin_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('gsssb_admin_token', token);
    } else {
      localStorage.removeItem('gsssb_admin_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ success: boolean; data: T; message?: string }> {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (this.token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errorMsg = `HTTP Error ${res.status}`;
      try {
        const errorJson = await res.json();
        errorMsg = errorJson.message || errorJson.detail || errorMsg;
      } catch (e) {
        // Fallback
      }
      throw new Error(errorMsg);
    }

    return await res.json();
  }

  // --- Applicant Chat & Voice ---

  async startSession(
    channel: string = 'WEB_VOICE',
    preferredLanguage: Language = 'gu'
  ) {
    return this.request<{
      session_id: string;
      session_token: string;
      conversation_id: string;
      preferred_language: Language;
      greeting_message: string;
    }>('/chat/session', {
      method: 'POST',
      body: JSON.stringify({
        channel,
        preferred_language: preferredLanguage,
      }),
    });
  }

  async getSessionHistory(sessionId: string) {
    return this.request<{
      id: string;
      session_id: string;
      language: Language;
      is_escalated: boolean;
      resolution_status: string;
      messages: ChatMessage[];
    }>(`/chat/session/${sessionId}`);
  }

  async sendChatMessage(
    sessionId: string,
    queryText: string,
    language?: Language
  ) {
    return this.request<ChatResponse>('/chat/message', {
      method: 'POST',
      body: JSON.stringify({
        session_id: sessionId,
        query_text: queryText,
        language,
      }),
    });
  }

  async processVoice(
    audioBlob: Blob,
    sessionId: string,
    preferredLanguage?: Language
  ) {
    const formData = new FormData();
    const ext = audioBlob.type.includes('webm') ? 'webm' : audioBlob.type.includes('mp4') ? 'mp4' : 'wav';
    formData.append('file', audioBlob, `applicant_speech.${ext}`);
    formData.append('session_id', sessionId);
    if (preferredLanguage) {
      formData.append('preferred_language', preferredLanguage);
    }

    return this.request<VoiceProcessResponse>('/voice/process', {
      method: 'POST',
      body: formData,
    });
  }

  async transcribeAudio(audioBlob: Blob, language?: Language) {
    const formData = new FormData();
    const ext = audioBlob.type.includes('webm') ? 'webm' : audioBlob.type.includes('mp4') ? 'mp4' : 'wav';
    formData.append('file', audioBlob, `audio.${ext}`);
    if (language) formData.append('language', language);

    return this.request<{
      transcript: string;
      detected_language: Language;
      confidence: number;
      duration_seconds: number;
    }>('/voice/transcribe', {
      method: 'POST',
      body: formData,
    });
  }

  async synthesizeSpeech(
    text: string,
    language: Language = 'gu',
    voiceId?: string,
    speed: number = 1.0
  ) {
    return this.request<{
      audio_base64: string;
      content_type: string;
      duration_seconds: number;
      language: string;
      voice_used: string;
    }>('/voice/synthesize', {
      method: 'POST',
      body: JSON.stringify({
        text,
        language,
        voice_id: voiceId,
        speed,
      }),
    });
  }

  // --- Admin Authentication ---

  async login(username: string, password: string) {
    const res = await this.request<{
      access_token: string;
      token_type: string;
      expires_in_minutes: number;
      admin: any;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (res.data?.access_token) {
      this.setToken(res.data.access_token);
    }
    return res;
  }

  async getAdminProfile() {
    return this.request<any>('/auth/me');
  }

  // --- Admin Analytics ---

  async getOverviewMetrics() {
    return this.request<OverviewMetrics>('/analytics/overview');
  }

  async getLanguageDistribution() {
    return this.request<LanguageDistribution>('/analytics/languages');
  }

  async getIntentDistribution() {
    return this.request<IntentCount[]>('/analytics/intents');
  }

  async getAnalyticsSummary() {
    return this.request<AnalyticsSummary>('/analytics/summary');
  }

  // --- Calls & Conversations Inspector ---

  async listCalls(
    language?: string,
    status?: string,
    page: number = 1,
    pageSize: number = 15
  ) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (language) params.append('language', language);
    if (status) params.append('status', status);

    return this.request<{
      items: CallSessionItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/calls?${params.toString()}`);
  }

  async getCallDetail(callId: string) {
    return this.request<{
      session: CallSessionItem;
      conversation: {
        id: string;
        messages: ChatMessage[];
      };
    }>(`/calls/${callId}`);
  }

  // --- Knowledge Base Documents ---

  async listDocuments(
    category?: string,
    isDemo?: boolean,
    page: number = 1,
    pageSize: number = 20
  ) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (category) params.append('category', category);
    if (isDemo !== undefined) params.append('is_demo', String(isDemo));

    return this.request<{
      items: DocumentItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/documents?${params.toString()}`);
  }

  async uploadDocument(formData: FormData) {
    return this.request<DocumentItem>('/documents/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async reindexDocument(documentId: string) {
    return this.request<{
      document_id: string;
      status: string;
      chunks_indexed: number;
    }>(`/documents/${documentId}/index`, {
      method: 'POST',
    });
  }

  async updateDocumentStatus(documentId: string, status: string) {
    return this.request<DocumentItem>(`/documents/${documentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteDocument(documentId: string) {
    return this.request<{ deleted_document_id: string }>(
      `/documents/${documentId}`,
      {
        method: 'DELETE',
      }
    );
  }

  // --- Escalation Queue ---

  async listEscalations(
    status?: string,
    priority?: string,
    page: number = 1,
    pageSize: number = 20
  ) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);

    return this.request<{
      items: EscalationItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/escalations?${params.toString()}`);
  }

  async createEscalation(payload: {
    conversation_id: string;
    call_id: string;
    reason: string;
    priority?: string;
    user_query_summary?: string;
  }) {
    return this.request<EscalationItem>('/escalations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateEscalation(
    escalationId: string,
    payload: {
      status?: string;
      priority?: string;
      assigned_agent?: string;
      agent_notes?: string;
    }
  ) {
    return this.request<EscalationItem>(`/escalations/${escalationId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  // --- Audit Logs ---

  async listAuditLogs(
    action?: string,
    targetEntity?: string,
    page: number = 1,
    pageSize: number = 25
  ) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (action) params.append('action', action);
    if (targetEntity) params.append('target_entity', targetEntity);

    return this.request<{
      items: AuditLogItem[];
      total: number;
      page: number;
      page_size: number;
      total_pages: number;
    }>(`/audit-logs?${params.toString()}`);
  }
}

export const api = new ApiClient();
