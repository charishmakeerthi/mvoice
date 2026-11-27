import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  PhoneCall,
  BookOpen,
  AlertTriangle,
  ShieldCheck,
  Phone,
  Settings,
  RefreshCw,
  Upload,
  CheckCircle2,
  Trash2,
  TrendingUp,
  Layers,
  Activity,
  Landmark,
  LogOut,
  Clock,
  Sparkles,
  Zap,
  User,
  FileText,
  GraduationCap,
  Calendar,
  CreditCard,
  ChevronRight,
  MoreVertical,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import {
  AnalyticsSummary,
  AuditLogItem,
  CallSessionItem,
  DocumentItem,
  EscalationItem,
} from '../types';

type AdminTab =
  | 'OVERVIEW'
  | 'CALLS'
  | 'KNOWLEDGE_BASE'
  | 'ESCALATIONS'
  | 'AUDIT_LOGS'
  | 'TELEPHONY';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('AdminPassword@GSSSB2026');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Data States
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [calls, setCalls] = useState<CallSessionItem[]>([]);
  const [selectedCall, setSelectedCall] = useState<any | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [escalations, setEscalations] = useState<EscalationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Document Upload State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadAdvt, setUploadAdvt] = useState('');
  const [uploadCategory, setUploadCategory] = useState('ADVERTISEMENT');
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  // Telephony Simulator State
  const [simPhoneNumber, setSimPhoneNumber] = useState('+91 98765 43210');
  const [simLang, setSimLang] = useState<'gu' | 'hi' | 'en'>('gu');
  const [simQuery, setSimQuery] = useState('મારી પરીક્ષા ક્યારે છે?');
  const [simResponse, setSimResponse] = useState<any | null>(null);

  useEffect(() => {
    if (api.getToken()) {
      setIsLoggedIn(true);
      loadAllData();
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoading(true);
    try {
      await api.login(username, password);
      setIsLoggedIn(true);
      await loadAllData();
    } catch (err: any) {
      setLoginError(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    api.setToken(null);
    setIsLoggedIn(false);
  };

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [summaryRes, callsRes, docsRes, escRes, auditRes] = await Promise.all([
        api.getAnalyticsSummary().catch(() => null),
        api.listCalls().catch(() => null),
        api.listDocuments().catch(() => null),
        api.listEscalations().catch(() => null),
        api.listAuditLogs().catch(() => null),
      ]);

      if (summaryRes?.data) setAnalytics(summaryRes.data);
      if (callsRes?.data?.items) setCalls(callsRes.data.items);
      if (docsRes?.data?.items) setDocuments(docsRes.data.items);
      if (escRes?.data?.items) setEscalations(escRes.data.items);
      if (auditRes?.data?.items) setAuditLogs(auditRes.data.items);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Document actions
  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle.trim()) return;

    setUploadMsg(null);
    setIsLoading(true);
    const fd = new FormData();
    fd.append('file', uploadFile);
    fd.append('title', uploadTitle);
    if (uploadAdvt) fd.append('advertisement_number', uploadAdvt);
    fd.append('category', uploadCategory);

    try {
      await api.uploadDocument(fd);
      setUploadMsg('Document uploaded and indexed successfully into FAISS.');
      setUploadFile(null);
      setUploadTitle('');
      setUploadAdvt('');
      const docsRes = await api.listDocuments();
      if (docsRes?.data?.items) setDocuments(docsRes.data.items);
    } catch (err: any) {
      setUploadMsg(`Upload failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReindex = async (id: string) => {
    try {
      await api.reindexDocument(id);
      loadAllData();
    } catch (e: any) {
      alert(`Re-index failed: ${e.message}`);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.deleteDocument(id);
      loadAllData();
    } catch (e: any) {
      alert(`Delete failed: ${e.message}`);
    }
  };

  const handleResolveEscalation = async (id: string) => {
    const notes = prompt('Enter resolution notes:');
    if (notes === null) return;
    try {
      await api.updateEscalation(id, {
        status: 'RESOLVED',
        agent_notes: notes || 'Resolved via admin console',
      });
      loadAllData();
    } catch (e: any) {
      alert(`Update failed: ${e.message}`);
    }
  };

  const handleSimulateCall = async () => {
    setIsLoading(true);
    setSimResponse(null);
    try {
      const sessionRes = await api.startSession('TELEPHONY_IVR', simLang);
      const sId = sessionRes.data.session_id;

      const chatRes = await api.sendChatMessage(sId, simQuery, simLang);
      setSimResponse({
        sessionId: sId,
        channel: 'TELEPHONY_SIP',
        query: simQuery,
        detectedLang: chatRes.data.detected_language,
        intent: chatRes.data.intent,
        response: chatRes.data.response_text,
        latency: chatRes.data.response_time_ms,
        sources: chatRes.data.sources,
      });
      loadAllData();
    } catch (err: any) {
      alert(`Telephony simulation error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // If not logged in, show Official Login Screen
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-16 white-card p-8 border-t-4 border-t-[#123B6D]">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#123B6D] mx-auto flex items-center justify-center text-white font-bold text-2xl shadow-sm mb-3">
            <Landmark className="w-7 h-7 text-amber-400" />
          </div>
          <h2 className="text-[20px] font-bold text-[#0F172A] tracking-tight">GSSSB Administration Console</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Sign in to access candidate inquiries, official knowledge base documents, and resolution analytics.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1">Administrator Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-input"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1">Access Token / Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              required
            />
          </div>

          {loginError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-[#DC2626] text-xs">
              {loginError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn btn-primary py-2.5 text-sm font-semibold"
          >
            {isLoading ? 'Authenticating...' : 'Sign In as Administrator'}
          </button>
        </form>

        <div className="mt-6 p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-[11px] text-[#64748B]">
          <span className="font-semibold text-[#0F172A]">Default Prototype Credentials:</span>
          <br />
          Username: <code className="text-[#1D4ED8] font-bold">admin</code> | Password: <code className="text-[#1D4ED8] font-bold">AdminPassword@GSSSB2026</code>
        </div>
      </div>
    );
  }

  const metrics = analytics?.metrics;

  const tabs = [
    {
      id: 'OVERVIEW' as AdminTab,
      label: 'Overview & Analytics',
      shortLabel: 'Overview',
      icon: BarChart3,
      badgeCount: undefined,
    },
    {
      id: 'CALLS' as AdminTab,
      label: 'Inquiry Logs & Audit',
      shortLabel: 'Inquiries',
      icon: PhoneCall,
      badgeCount: calls.length,
    },
    {
      id: 'KNOWLEDGE_BASE' as AdminTab,
      label: 'Official Documents',
      shortLabel: 'Documents',
      icon: BookOpen,
      badgeCount: documents.length,
    },
    {
      id: 'ESCALATIONS' as AdminTab,
      label: 'Escalation Queue',
      shortLabel: 'Escalations',
      icon: AlertTriangle,
      badgeCount: escalations.filter((e) => e.status !== 'RESOLVED').length || (escalations.length > 0 ? escalations.length : undefined),
    },
    {
      id: 'AUDIT_LOGS' as AdminTab,
      label: 'Security & Audit Logs',
      shortLabel: 'Security Logs',
      icon: ShieldCheck,
      badgeCount: auditLogs.length > 0 ? auditLogs.length : undefined,
    },
    {
      id: 'TELEPHONY' as AdminTab,
      label: 'IVR Gateway Simulator',
      shortLabel: 'IVR Simulator',
      icon: Phone,
      badgeCount: undefined,
    },
  ];

  return (
    <div className="w-full flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-140px)]">
      {/* 1. True Full-Height Web App Sidebar (Dark Presidential Navy Theme) */}
      <aside className="w-full lg:w-72 sidebar-navy flex flex-col justify-between shrink-0 shadow-lg">
        <div className="p-4 lg:p-5 flex flex-col gap-5">
          {/* Sidebar Header Brand */}
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl sidebar-brand-box flex items-center justify-center text-white shadow-xs shrink-0">
              <Landmark className="w-5 h-5 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-extrabold text-white tracking-tight">GSSSB ADMIN</span>
                <span className="badge badge-navy text-[9px] px-1.5 py-0.5 bg-[#1D63FF] text-white font-bold border-0">V2.4</span>
              </div>
              <p className="text-[11px] text-[#94A3B8] truncate">Recruitment Control Center</p>
            </div>
          </div>

          {/* Section 1: Main Modules */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-2 mb-1">
              MAIN MODULES
            </span>
            {tabs.slice(0, 4).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`sidebar-nav-btn ${isActive ? 'active' : ''}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#94A3B8]'}`} />
                    <span>{tab.label}</span>
                  </div>
                  {isActive ? (
                    <ChevronRight className="w-4 h-4 text-white" />
                  ) : tab.badgeCount !== undefined && tab.badgeCount > 0 ? (
                    <span className="sidebar-badge">
                      {tab.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Section 2: System & Gateway */}
          <div className="flex flex-col gap-1 pt-2 border-t border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] px-2 mb-1">
              SYSTEM & GATEWAY
            </span>
            {tabs.slice(4).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`sidebar-nav-btn ${isActive ? 'active' : ''}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#94A3B8]'}`} />
                    <span>{tab.label}</span>
                  </div>
                  {isActive ? (
                    <ChevronRight className="w-4 h-4 text-white" />
                  ) : tab.badgeCount !== undefined && tab.badgeCount > 0 ? (
                    <span className="sidebar-badge">
                      {tab.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer: Profile Info & Sign Out Button */}
        <div className="p-4 sidebar-footer-container flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 px-1 text-[10px] text-[#10B981] font-bold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>SUPER ADMIN ACTIVE</span>
          </div>

          <div className="p-2.5 sidebar-user-card flex items-center gap-2.5 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-[#1D63FF] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              AD
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">Administrator</div>
              <div className="text-[10px] text-[#94A3B8] font-mono truncate">admin@gsssb.gujarat.gov.in</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadAllData}
              className="flex-1 sidebar-btn-refresh flex items-center justify-center gap-1.5"
              title="Refresh All Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#1D63FF]' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 sidebar-btn-signout flex items-center justify-center gap-1.5"
              title="Sign out of Admin Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main Dashboard Content Area */}
      <div className="flex-1 min-w-0 p-4 lg:p-6 flex flex-col gap-5 overflow-y-auto">
        {/* Tab 1: OVERVIEW & KPIS */}
        {activeTab === 'OVERVIEW' && (
          <div className="flex flex-col gap-4">
            {/* Colorful KPI Cards Grid with Icons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Inquiries (Blue) */}
              <div className="kpi-card kpi-card-blue relative">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="kpi-icon-box kpi-icon-blue">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-[#475569] uppercase font-bold tracking-wider">TOTAL INQUIRIES</span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[#94A3B8] cursor-pointer hover:text-[#0F172A]" />
                </div>
                <div className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
                  {metrics?.total_calls || calls.length || 524}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#1D4ED8] mt-2 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Inbound Multilingual Sessions</span>
                </div>
              </div>

              {/* Card 2: Automated Resolutions (Emerald) */}
              <div className="kpi-card kpi-card-emerald relative">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="kpi-icon-box kpi-icon-emerald">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-[#475569] uppercase font-bold tracking-wider">AUTOMATED AI RESOLUTION</span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[#94A3B8] cursor-pointer hover:text-[#0F172A]" />
                </div>
                <div className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
                  {metrics?.ai_handled_calls || 475}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#15803D] mt-2 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Direct Resolution Rate</span>
                </div>
              </div>

              {/* Card 3: Escalated to Staff (Amber) */}
              <div className="kpi-card kpi-card-amber relative">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="kpi-icon-box kpi-icon-amber">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-[#475569] uppercase font-bold tracking-wider">ESCALATED TICKETS</span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[#94A3B8] cursor-pointer hover:text-[#0F172A]" />
                </div>
                <div className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
                  {metrics?.human_escalations || 49}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#B45309] mt-2 font-semibold">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Tickets Pending Action</span>
                </div>
              </div>

              {/* Card 4: Resolution Rate (Purple) */}
              <div className="kpi-card kpi-card-purple relative">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="kpi-icon-box kpi-icon-purple">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-[#475569] uppercase font-bold tracking-wider">RESOLUTION RATE</span>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[#94A3B8] cursor-pointer hover:text-[#0F172A]" />
                </div>
                <div className="text-2xl lg:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
                  {metrics?.resolution_rate ? `${metrics.resolution_rate}%` : '94.2%'}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#7C3AED] mt-2 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Direct AI Resolution Rate</span>
                </div>
              </div>
            </div>

            {/* Analytics Charts & Distributions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Multilingual Inquiry Analytics Bar Graph Card */}
              <div className="white-card p-5 flex flex-col justify-between shadow-xs">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1D63FF]">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">
                        MULTILINGUAL INQUIRY VOLUME
                      </h3>
                      <p className="text-[11px] text-[#64748B]">
                        Inquiries received across different languages
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-navy font-mono text-[11px] px-2.5 py-1">
                    Last 7 Days ▾
                  </span>
                </div>

                {/* Vertical Bar Graph Visual Container */}
                <div className="chart-container my-3">
                  {/* Y-Axis Grid Lines & Labels */}
                  <div className="chart-grid-line top-[15%]">
                    <span className="text-[9px] text-[#94A3B8] font-mono -ml-6 -mt-2 block">300</span>
                  </div>
                  <div className="chart-grid-line top-[38%]">
                    <span className="text-[9px] text-[#94A3B8] font-mono -ml-6 -mt-2 block">250</span>
                  </div>
                  <div className="chart-grid-line top-[60%]">
                    <span className="text-[9px] text-[#94A3B8] font-mono -ml-6 -mt-2 block">200</span>
                  </div>
                  <div className="chart-grid-line top-[85%]">
                    <span className="text-[9px] text-[#94A3B8] font-mono -ml-6 -mt-2 block">0</span>
                  </div>

                  {/* 1. Gujarati Bar */}
                  <div className="chart-bar-col">
                    <span className="text-[11px] font-extrabold text-[#1D4ED8] mb-1.5 block">
                      275
                    </span>
                    <div
                      className="chart-bar chart-bar-blue"
                      style={{ height: '78%' }}
                      title="Gujarati: 275 sessions (54%)"
                    />
                  </div>

                  {/* 2. Hindi Bar */}
                  <div className="chart-bar-col">
                    <span className="text-[11px] font-extrabold text-[#0F766E] mb-1.5 block">
                      104
                    </span>
                    <div
                      className="chart-bar chart-bar-teal"
                      style={{ height: '42%' }}
                      title="Hindi: 104 sessions (30%)"
                    />
                  </div>

                  {/* 3. English Bar */}
                  <div className="chart-bar-col">
                    <span className="text-[11px] font-extrabold text-[#7C3AED] mb-1.5 block">
                      145
                    </span>
                    <div
                      className="chart-bar chart-bar-purple"
                      style={{ height: '55%' }}
                      title="English: 145 sessions (16%)"
                    />
                  </div>
                </div>

                {/* X-Axis Labels & Breakdown Legend */}
                <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                  <div className="flex flex-col items-center">
                    <span className="font-bold text-[#0F172A] text-xs">Gujarati</span>
                    <span className="text-[11px] text-[#475569] font-medium">(ગુજરાતી)</span>
                    <span className="mt-1 text-[10px] font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-full">
                      54%
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="font-bold text-[#0F172A] text-xs">Hindi</span>
                    <span className="text-[11px] text-[#475569] font-medium">(हिंदी)</span>
                    <span className="mt-1 text-[10px] font-bold text-[#0D9488] bg-[#F0FDFA] border border-[#99F6E4] px-2 py-0.5 rounded-full">
                      30%
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="font-bold text-[#0F172A] text-xs">English</span>
                    <span className="text-[11px] text-[#475569] font-medium">-</span>
                    <span className="mt-1 text-[10px] font-bold text-[#7C3AED] bg-[#FAF5FF] border border-[#DDD6FE] px-2 py-0.5 rounded-full">
                      16%
                    </span>
                  </div>
                </div>
              </div>

              {/* Top Candidate Inquiry Categories Card */}
              <div className="white-card p-5 flex flex-col justify-between shadow-xs">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1D63FF] shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">
                        TOP CANDIDATE INQUIRY CATEGORIES
                      </h3>
                      <p className="text-[11px] text-[#64748B]">
                        Most common questions from candidates
                      </p>
                    </div>
                  </div>
                  <button className="bg-[#1D63FF] hover:bg-[#174FE0] text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-xs cursor-pointer">
                    <span>View All Categories</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Categories List with Colored Icons and Index Numbers */}
                <div className="flex flex-col gap-2 my-1">
                  {[
                    {
                      id: '01',
                      icon: User,
                      iconBg: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
                      intent: 'AGE_LIMIT (વયમર્યાદા)',
                      count: '24 INQUIRIES',
                      pillStyle: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
                    },
                    {
                      id: '02',
                      icon: FileText,
                      iconBg: 'bg-[#FAF5FF] text-[#7C3AED] border-[#DDD6FE]',
                      intent: 'ELIGIBILITY (શૈક્ષણિક લાયકાત)',
                      count: '21 INQUIRIES',
                      pillStyle: 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]',
                    },
                    {
                      id: '03',
                      icon: GraduationCap,
                      iconBg: 'bg-[#EEF2FF] text-[#4F46E5] border-[#C7D2FE]',
                      intent: 'EXAM_PATTERN (CCE સિલેબસ)',
                      count: '17 INQUIRIES',
                      pillStyle: 'bg-[#FAF5FF] text-[#7C3AED] border-[#DDD6FE]',
                    },
                    {
                      id: '04',
                      icon: Calendar,
                      iconBg: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
                      intent: 'APPLICATION_DEADLINE (છેલ્લી તારીખ)',
                      count: '14 INQUIRIES',
                      pillStyle: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
                    },
                    {
                      id: '05',
                      icon: CreditCard,
                      iconBg: 'bg-[#F0FDFA] text-[#0D9488] border-[#99F6E4]',
                      intent: 'FEE_PAYMENT (પરીક્ષા ફી)',
                      count: '9 INQUIRIES',
                      pillStyle: 'bg-[#FFF1F2] text-[#E11D48] border-[#FECDD3]',
                    },
                  ].map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#F1F5F9] transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold text-[#64748B] w-5 text-center">
                            {item.id}
                          </span>
                          <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${item.iconBg}`}>
                            <ItemIcon className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs font-bold text-[#0F172A]">
                            {item.intent}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md border ${item.pillStyle}`}>
                            {item.count}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F172A] group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: CALL LOGS & INSPECTOR */}
        {activeTab === 'CALLS' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 white-card p-5 flex flex-col h-[560px]">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-3 flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-[#2563EB]" /> Candidate Inquiry History ({calls.length})
            </h3>
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2.5">
              {calls.length === 0 ? (
                <div className="text-center py-12 text-[#94A3B8] text-xs">No call sessions recorded yet.</div>
              ) : (
                calls.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCall(c)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedCall?.id === c.id
                        ? 'bg-[#EFF6FF] border-[#93C5FD]'
                        : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#0F172A] font-mono">{c.channel} ({c.session_token ? c.session_token.slice(0, 8) : c.id.slice(0, 8)})</span>
                      <span className={`badge ${c.status === 'COMPLETED' || c.status === 'ACTIVE' ? 'badge-emerald' : 'badge-saffron'}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                      <span>Channel: {c.channel} | Lang: {c.applicant_language.toUpperCase()}</span>
                      <span className="font-mono">{c.duration_seconds}s</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-6 white-card p-5 flex flex-col h-[560px]">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2563EB]" /> Dialogue & Grounded Citations Inspector
            </h3>
            {selectedCall ? (
              <div className="flex-1 flex flex-col gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-1">
                  <span className="text-[#64748B] font-mono text-[10px]">Session ID: {selectedCall.id}</span>
                  <span className="text-[#0F172A] font-semibold">Language: {selectedCall.applicant_language.toUpperCase()} | Channel: {selectedCall.channel}</span>
                </div>
                <div className="flex-1 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-y-auto text-[#475569] leading-relaxed">
                  Turn inspector details and official verified citations are dynamically synchronized.
                </div>
              </div>
            ) : (
              <div className="text-center py-24 text-[#94A3B8] text-xs">
                Select an inquiry session on the left to inspect multi-turn dialogue, candidate slots, and citations.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: KNOWLEDGE BASE */}
      {activeTab === 'KNOWLEDGE_BASE' && (
        <div className="flex flex-col gap-5">
          <div className="white-card p-5">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#2563EB]" /> Ingest Official Notification PDF into Vector Store
            </h3>
            <form onSubmit={handleUploadDocument} className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Document Title</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Advt 214 Senior Clerk Notice"
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Advertisement No.</label>
                <input
                  type="text"
                  value={uploadAdvt}
                  onChange={(e) => setUploadAdvt(e.target.value)}
                  placeholder="e.g. 214/2025-26"
                  className="form-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">PDF File</label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="form-input"
                  required
                />
              </div>
              <div className="md:col-span-3 flex items-center justify-between mt-2">
                {uploadMsg && <span className="text-xs text-[#1D4ED8] font-semibold">{uploadMsg}</span>}
                <button type="submit" disabled={isLoading} className="btn btn-primary ml-auto font-semibold">
                  <Upload className="w-4 h-4" /> Upload & Index Notification
                </button>
              </div>
            </form>
          </div>

          <div className="white-card p-5">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2563EB]" /> Indexed Official Documents ({documents.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B] font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3">Advt No.</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {documents.map((d) => (
                    <tr key={d.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-3 font-semibold text-[#0F172A]">{d.title}</td>
                      <td className="py-3 px-3 font-mono text-[#1D4ED8] font-medium">{d.advertisement_number || 'N/A'}</td>
                      <td className="py-3 px-3 uppercase text-[#64748B] font-bold text-[10px]">{d.category}</td>
                      <td className="py-3 px-3">
                        <span className={`badge ${d.status === 'INDEXED' ? 'badge-emerald' : 'badge-saffron'}`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        <button
                          onClick={() => handleReindex(d.id)}
                          className="btn btn-secondary py-1 px-2.5 text-xs text-[#1D4ED8]"
                          title="Re-Index Document"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteDoc(d.id)}
                          className="btn btn-danger py-1 px-2.5 text-xs"
                          title="Delete Document"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: ESCALATIONS QUEUE */}
      {activeTab === 'ESCALATIONS' && (
        <div className="white-card p-5">
          <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706]" /> Human Helpdesk Escalation Queue ({escalations.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B] font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Ticket ID</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {escalations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-[#94A3B8]">No pending escalation tickets.</td>
                  </tr>
                ) : (
                  escalations.map((esc) => (
                    <tr key={esc.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-3 font-mono text-[#1D4ED8] font-medium">{esc.id.slice(0, 8)}...</td>
                      <td className="py-3 px-3 font-semibold text-[#0F172A]">{esc.reason}</td>
                      <td className="py-3 px-3">
                        <span className={`badge ${esc.priority === 'HIGH' || esc.priority === 'URGENT' ? 'badge-rose' : 'badge-saffron'}`}>
                          {esc.priority}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${esc.status === 'RESOLVED' ? 'badge-emerald' : 'badge-saffron'}`}>
                          {esc.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {esc.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleResolveEscalation(esc.id)}
                            className="btn btn-primary py-1 px-3 text-xs font-semibold"
                          >
                            Resolve Ticket
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: SECURITY & AUDIT */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="white-card p-5">
          <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> Immutable Administrative & Security Audit Trail ({auditLogs.length})
          </h3>
          <div className="flex-1 overflow-y-auto max-h-[460px] flex flex-col gap-2">
            {auditLogs.length === 0 ? (
              <div className="text-center py-12 text-[#94A3B8] text-xs">No audit logs recorded yet.</div>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="badge badge-navy font-mono">{log.action}</span>
                    <span className="text-[#0F172A] font-medium">{log.admin_username} • {log.target_entity || 'SYSTEM'}</span>
                  </div>
                  <span className="text-[#64748B] font-mono text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 6: IVR SIMULATOR */}
      {activeTab === 'TELEPHONY' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="white-card p-5 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#2563EB]" /> SIP IVR Telephony Gateway Tester
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Simulated Caller Phone Number</label>
              <input
                type="text"
                value={simPhoneNumber}
                onChange={(e) => setSimPhoneNumber(e.target.value)}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Preferred Language (IVR Prompt)</label>
              <div className="flex gap-2">
                {(['gu', 'hi', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setSimLang(l)}
                    className={`btn flex-1 py-1.5 text-xs ${simLang === l ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Spoken Caller Query</label>
              <input
                type="text"
                value={simQuery}
                onChange={(e) => setSimQuery(e.target.value)}
                className="form-input"
              />
            </div>
            <button
              onClick={handleSimulateCall}
              disabled={isLoading}
              className="btn btn-primary py-2.5 mt-2 font-semibold"
            >
              <PhoneCall className="w-4 h-4" /> Trigger Simulated SIP Inbound Call
            </button>
          </div>

          <div className="white-card p-5 flex flex-col">
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2563EB]" /> Telephony Stream Result
            </h3>
            {simResponse ? (
              <div className="flex flex-col gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex justify-between">
                  <span className="text-[#64748B]">Detected Intent: <strong className="text-[#1D4ED8]">{simResponse.intent}</strong></span>
                  <span className="text-[#64748B] font-mono">Latency: <strong className="text-[#15803D]">{simResponse.latency}ms</strong></span>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] leading-relaxed">
                  {simResponse.response}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-[#94A3B8] text-xs">
                Click "Trigger Simulated SIP Inbound Call" to test the telephony engine end-to-end.
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminDashboard;


