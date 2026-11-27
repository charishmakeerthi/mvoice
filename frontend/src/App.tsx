import React, { useState, useEffect } from 'react';
import { ApplicantVoiceUI } from './components/ApplicantVoiceUI';
import { AdminDashboard } from './components/AdminDashboard';
import { Mic, ShieldCheck, RefreshCw, Landmark } from 'lucide-react';

export const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'APPLICANT' | 'ADMIN'>('APPLICANT');
  const [backendStatus, setBackendStatus] = useState<'HEALTHY' | 'CHECKING' | 'ERROR'>('CHECKING');
  const [backendLatency, setBackendLatency] = useState<number | null>(null);

  const checkHealth = async () => {
    try {
      const start = performance.now();
      const res = await fetch('/api/v1/health');
      const latency = Math.round(performance.now() - start);
      if (res.ok) {
        setBackendStatus('HEALTHY');
        setBackendLatency(latency);
      } else {
        setBackendStatus('ERROR');
      }
    } catch {
      setBackendStatus('ERROR');
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#0F172A]">
      {/* 1. National Tricolor Micro-Accent Strip */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#FF9933] via-[#FFFFFF] to-[#138808]" />

      {/* 2. Official Government Masthead Bar */}
      <div className="bg-[#0C2340] text-white text-[11.5px] py-1 px-4 font-medium border-b border-[#08182B] shadow-xs">
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-wider text-slate-100">
              GUJARAT SUBORDINATE SERVICE SELECTION BOARD
            </span>
            <span className="text-blue-300 opacity-60">•</span>
            <span className="text-slate-300 font-normal">Government of Gujarat</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#FCD34D] font-medium tracking-wide">
              સત્તાવાર ઉમેદવાર હેલ્પડેસ્ક પોર્ટલ
            </span>
          </div>
        </div>
      </div>

      {/* 3. Main Header Navigation Bar (Minimized Compact Size) */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-50 shadow-xs py-2 px-4 sm:px-6">
        <div className="w-full flex items-center justify-between flex-wrap gap-2.5">
          {/* Logo & Official Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#1D63FF] to-[#0C2340] flex items-center justify-center text-white shadow-xs border border-blue-800 shrink-0">
              <Landmark className="w-4 h-4 text-[#FCD34D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[17px] md:text-[18px] font-extrabold tracking-tight block leading-tight">
                  <span className="text-[#0C2340]">GSSSB</span>{' '}
                  <span className="text-[#1D63FF]">RECRUITMENT</span>{' '}
                  <span className="text-[#0C2340]">ASSISTANCE</span>
                </h1>
                <span className="badge badge-official flex items-center gap-1 shadow-xs text-[10px] py-0.5 px-2">
                  <ShieldCheck className="w-3 h-3 text-[#FCD34D]" />
                  OFFICIAL PORTAL
                </span>
              </div>
              <p className="text-[11px] md:text-[12px] text-[#475569] block font-normal leading-tight">
                <span className="text-[#D97706] font-semibold">ગુજરાત ગૌણ સેવા પસંદગી મંડળ</span> — Multilingual AI Recruitment Voice & Chat Assistant
              </p>
            </div>
          </div>

          {/* Right Action Cluster: Portal Switcher */}
          <div className="flex items-center gap-2.5 ml-auto">
            {/* Portal Switcher */}
            <div className="flex items-center gap-1 bg-[#F1F5F9] p-0.5 rounded-lg border border-[#CBD5E1]">
              <button
                onClick={() => setViewMode('APPLICANT')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'APPLICANT'
                    ? 'bg-[#0C2340] text-white shadow-xs font-bold'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/80'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Candidate Portal
              </button>
              <button
                onClick={() => setViewMode('ADMIN')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  viewMode === 'ADMIN'
                    ? 'bg-[#0C2340] text-white shadow-xs font-bold'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/80'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Console
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content View */}
      <main className="flex-1 w-full flex flex-col">
        {viewMode === 'APPLICANT' ? (
          <div className="py-6 px-4 max-w-7xl mx-auto w-full flex-1">
            <ApplicantVoiceUI />
          </div>
        ) : (
          <AdminDashboard />
        )}
      </main>

      {/* Footer with Government Notice */}
      <footer className="border-t border-[#E2E8F0] bg-white py-4 px-4 text-center text-xs text-[#64748B]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <span className="text-[#B45309] font-medium text-xs flex items-center justify-center gap-1.5">
            ⚠️ DEMO DATA ONLY — FOR PROTOTYPE INNOVATION DEMONSTRATION
          </span>
          <span className="text-xs text-[#64748B]">
            Official GSSSB Multilingual Recruitment Knowledge Base • Gujarati (Dhwani), Hindi (Swara), English (Neerja)
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
