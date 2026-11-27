export type Language = 'gu' | 'hi' | 'en';

export interface RetrievedSource {
  document_name: string;
  advertisement_number?: string;
  page_number: number;
  section?: string;
  chunk_text: string;
  relevance_score: number;
  is_demo_data: boolean;
}

export interface ChatMessage {
  id: string;
  sender_type: 'USER' | 'ASSISTANT';
  text_content: string;
  audio_url?: string;
  detected_language?: Language;
  intent?: string;
  confidence_score?: number;
  retrieved_sources?: RetrievedSource[];
  response_time_ms?: number;
  created_at: string;
}

export interface ChatResponse {
  query_text: string;
  detected_language: Language;
  intent: string;
  confidence_score: number;
  response_text: string;
  sources: RetrievedSource[];
  slots: Record<string, any>;
  follow_up_required: boolean;
  follow_up_question?: string;
  is_escalated: boolean;
  escalation_reason?: string;
  response_time_ms: number;
}

export interface VoiceProcessResponse {
  transcript: string;
  detected_language: Language;
  intent: string;
  response_text: string;
  audio_base64?: string;
  audio_duration_seconds?: number;
  sources: RetrievedSource[];
  slots: Record<string, any>;
  is_escalated: boolean;
  escalation_reason?: string;
  follow_up_required: boolean;
  follow_up_question?: string;
  confidence_score: number;
  total_latency_ms: number;
}

export interface OverviewMetrics {
  total_calls: number;
  ai_handled_calls: number;
  human_escalations: number;
  resolution_rate: number;
  escalation_rate: number;
  avg_response_time_ms: number;
  active_documents: number;
}

export interface LanguageDistribution {
  gujarati: number;
  hindi: number;
  english: number;
  other: number;
}

export interface IntentCount {
  intent: string;
  count: number;
  percentage: number;
}

export interface AnalyticsSummary {
  metrics: OverviewMetrics;
  language_distribution: LanguageDistribution;
  top_intents: IntentCount[];
  volume_trend: any[];
}

export interface DocumentItem {
  id: string;
  title: string;
  advertisement_number?: string;
  category: string;
  file_path: string;
  total_pages: number;
  status: string;
  is_demo_data: boolean;
  document_date?: string;
  created_at: string;
  updated_at: string;
}

export interface EscalationItem {
  id: string;
  conversation_id: string;
  call_id: string;
  reason: string;
  status: 'PENDING' | 'ASSIGNED' | 'RESOLVED' | 'REJECTED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assigned_agent?: string;
  agent_notes?: string;
  user_query_summary?: string;
  created_at: string;
  resolved_at?: string;
}

export interface AuditLogItem {
  id: string;
  admin_id?: string;
  admin_username: string;
  action: string;
  target_entity?: string;
  target_id?: string;
  ip_address?: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface CallSessionItem {
  id: string;
  session_token: string;
  channel: string;
  applicant_language: string;
  status: string;
  duration_seconds: number;
  started_at: string;
  ended_at?: string;
  is_escalated: boolean;
  resolution_status: string;
  message_count: number;
}
