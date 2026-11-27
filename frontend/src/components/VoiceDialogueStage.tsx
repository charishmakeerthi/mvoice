import React from 'react';
import { Bot, Mic, MicOff, User, VolumeX, Sparkles } from 'lucide-react';
import { Language } from '../types';

export type StageMode =
  | 'IDLE'
  | 'HUMAN_SPEAKING'
  | 'HUMAN_SENDING'
  | 'ROBOT_SPEAKING'
  | 'ERROR';

interface VoiceDialogueStageProps {
  mode: StageMode;
  language: Language;
  isRecording: boolean;
  isPlayingAudio: boolean;
  isBusy: boolean;
  recordingSeconds: number;
  liveTranscript: string;
  voiceName: string;
  onToggleRecording: () => void;
  onStopAudio: () => void;
}

export const VoiceDialogueStage: React.FC<VoiceDialogueStageProps> = ({
  mode,
  language,
  isRecording,
  isPlayingAudio,
  isBusy,
  recordingSeconds,
  liveTranscript,
  voiceName,
  onToggleRecording,
  onStopAudio,
}) => {
  const isHumanActive = mode === 'HUMAN_SPEAKING' || mode === 'HUMAN_SENDING';
  const isRobotActive = mode === 'ROBOT_SPEAKING';

  const humanBadgeText =
    mode === 'HUMAN_SPEAKING'
      ? language === 'gu'
        ? 'ઉમેદવાર બોલી રહ્યા છે...'
        : language === 'hi'
        ? 'उम्मीदवार बोल रहे हैं...'
        : 'Speaking Question...'
      : mode === 'HUMAN_SENDING'
      ? language === 'gu'
        ? 'પ્રશ્ન મોકલાઈ રહ્યો છે...'
        : language === 'hi'
        ? 'प्रश्न भेजा जा रहा है...'
        : 'Sending Question...'
      : language === 'gu'
      ? 'ઉમેદવાર'
      : language === 'hi'
      ? 'उम्मीदवार'
      : 'Candidate';

  const humanSubText =
    mode === 'HUMAN_SPEAKING'
      ? 'Voice input active'
      : mode === 'HUMAN_SENDING'
      ? 'Sending to AI...'
      : language === 'gu'
      ? 'બોલવા માટે ક્લિક કરો'
      : language === 'hi'
      ? 'बोलने के लिए क्लिक करें'
      : 'Click to speak';

  const robotBadgeText =
    mode === 'ROBOT_SPEAKING'
      ? language === 'gu'
        ? 'AI બોટ જવાબ આપી રહ્યો છે...'
        : language === 'hi'
        ? 'AI बॉट उत्तर दे रहा है...'
        : 'AI Voice Bot Answering...'
      : mode === 'HUMAN_SENDING'
      ? 'Searching Notices...'
      : mode === 'HUMAN_SPEAKING'
      ? 'Listening...'
      : 'AI Voice Bot';

  const robotSubText =
    mode === 'ROBOT_SPEAKING'
      ? voiceName
      : mode === 'HUMAN_SENDING'
      ? 'Analyzing query'
      : mode === 'HUMAN_SPEAKING'
      ? 'Receiving audio'
      : 'Ready to assist';

  const streamLabel =
    mode === 'HUMAN_SPEAKING'
      ? 'USER VOICE →'
      : mode === 'HUMAN_SENDING'
      ? 'SENDING →'
      : mode === 'ROBOT_SPEAKING'
      ? '← VOICE STREAM'
      : 'VOICE STREAM';

  return (
    <div className="vds-wrapper">
      {/* Top Actor Status Pills Row */}
      <div className="vds-top-pills">
        <div className="vds-pill-slot vds-pill-left">
          <span
            className={`vds-actor-pill ${
              mode === 'HUMAN_SPEAKING'
                ? 'vds-actor-pill-human-speak'
                : mode === 'HUMAN_SENDING'
                ? 'vds-actor-pill-human-send'
                : 'vds-actor-pill-muted'
            }`}
          >
            {isHumanActive ? <span className="vds-dot-ping" /> : <User className="vds-icon-xs" />}
            <span>{isHumanActive ? humanBadgeText : voiceName}</span>
          </span>
        </div>

        <div className="vds-pill-slot vds-pill-right">
          <span
            className={`vds-actor-pill ${
              isRobotActive
                ? 'vds-actor-pill-robot-speak'
                : isHumanActive
                ? 'vds-actor-pill-robot-listen'
                : 'vds-actor-pill-robot-idle'
            }`}
          >
            <Bot className="vds-icon-sm" />
            <span>{robotBadgeText}</span>
          </span>
        </div>
      </div>

      {/* Main Neat Cards Stage: Neutral User Card <-> Voice Stream <-> AI Robot Card */}
      <div className={`vds-stage vds-stage-cards vds-mode-${mode.toLowerCase()}`}>
        {/* LEFT CARD: GENDER-NEUTRAL USER ICON CARD */}
        <button
          type="button"
          onClick={onToggleRecording}
          disabled={isBusy}
          className={`vds-actor-card vds-user-card ${isHumanActive ? 'vds-card-human-active' : ''}`}
          title={isRecording ? 'Click to stop and send voice question' : 'Click to speak your question'}
        >
          <span className="vds-card-eyebrow">APPLICANT</span>

          <div className="vds-avatar-stage">
            {/* Ripple rings when user speaks or sends */}
            {isHumanActive && (
              <>
                <span className="vds-avatar-ring vds-ring-1" />
                <span className="vds-avatar-ring vds-ring-2" />
              </>
            )}

            <div className={`vds-user-avatar ${isHumanActive ? 'is-speaking' : ''}`}>
              <User className="vds-user-svg-icon" />
            </div>

            {/* Outgoing Acoustic Waves (User -> Center) */}
            <svg viewBox="0 0 28 48" className={`vds-card-arcs vds-arcs-right ${isHumanActive ? 'is-active' : ''}`} aria-hidden="true">
              <path d="M5 16 Q13 24 5 32" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" className="vds-wave-arc vds-arc-1" />
              <path d="M12 10 Q23 24 12 38" fill="none" stroke="#3B82F6" strokeWidth="2.1" strokeLinecap="round" className="vds-wave-arc vds-arc-2" />
              <path d="M19 5 Q30 24 19 43" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" className="vds-wave-arc vds-arc-3" />
            </svg>
          </div>

          <div className="vds-card-meta">
            <span className="vds-card-title">{humanBadgeText}</span>
            <span className="vds-card-sub">{humanSubText}</span>
          </div>
        </button>

        {/* CENTER: DIRECTIONAL VOICE STREAM PILL */}
        <div className="vds-center-stream">
          <div className={`vds-stream-tag vds-stream-tag-${mode.toLowerCase()}`}>
            <span className="vds-stream-tag-dot" />
            <span>{streamLabel}</span>
          </div>

          <div className={`vds-stream-capsule vds-stream-capsule-${mode.toLowerCase()}`}>
            {/* Left-to-right chevrons when User speaks or sends */}
            <div className={`vds-flow-arrows vds-flow-ltr ${isHumanActive ? 'is-active' : ''}`}>
              <span>›</span>
              <span>›</span>
            </div>

            {/* Right-to-left chevrons when Robot speaks */}
            <div className={`vds-flow-arrows vds-flow-rtl ${isRobotActive ? 'is-active' : ''}`}>
              <span>‹</span>
              <span>‹</span>
            </div>

            {/* Center Equalizer Bars */}
            <div className="vds-eq-bars" aria-hidden="true">
              {[0.55, 0.9, 0.65, 1, 0.75, 0.95, 0.6, 0.85, 0.5].map((scale, idx) => (
                <span
                  key={idx}
                  className={`vds-eq-bar ${
                    isHumanActive
                      ? 'vds-eq-human'
                      : isRobotActive
                      ? 'vds-eq-robot'
                      : 'vds-eq-idle'
                  }`}
                  style={{
                    animationDelay: `${idx * 0.09}s`,
                    ['--bar-scale' as any]: scale,
                  }}
                />
              ))}
            </div>

            {/* Traveling Signal Orb */}
            {isHumanActive && <span className="vds-travel-orb vds-travel-ltr" />}
            {isRobotActive && <span className="vds-travel-orb vds-travel-rtl" />}
          </div>

          {/* Interactive Mic Pill under stream */}
          <button
            type="button"
            onClick={onToggleRecording}
            disabled={isBusy}
            className={`vds-mic-pill ${isRecording ? 'vds-mic-pill-recording' : ''}`}
            aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
          >
            {isRecording ? (
              <>
                <MicOff className="vds-icon-sm" />
                <span>Send ({recordingSeconds}s)</span>
              </>
            ) : (
              <>
                <Mic className="vds-icon-sm" />
                <span>
                  {mode === 'HUMAN_SENDING'
                    ? 'Sending...'
                    : language === 'gu'
                    ? 'બોલો'
                    : language === 'hi'
                    ? 'बोलें'
                    : 'Speak'}
                </span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT CARD: AI VOICE BOT ROBOT CARD */}
        <div className={`vds-actor-card vds-robot-card ${isRobotActive ? 'vds-card-robot-active' : ''}`}>
          <span className="vds-card-eyebrow vds-card-eyebrow-ai">AI ASSISTANT</span>

          <div className="vds-avatar-stage">
            {/* Outgoing Acoustic Waves (Robot -> Center) */}
            <svg viewBox="0 0 28 48" className={`vds-card-arcs vds-arcs-left ${isRobotActive ? 'is-active' : ''}`} aria-hidden="true">
              <path d="M23 16 Q15 24 23 32" fill="none" stroke="#0D9488" strokeWidth="2.4" strokeLinecap="round" className="vds-wave-arc vds-arc-1" />
              <path d="M16 10 Q5 24 16 38" fill="none" stroke="#06B6D4" strokeWidth="2.1" strokeLinecap="round" className="vds-wave-arc vds-arc-2" />
              <path d="M9 5 Q-2 24 9 43" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" className="vds-wave-arc vds-arc-3" />
            </svg>

            {isRobotActive && (
              <>
                <span className="vds-avatar-ring vds-ring-robot vds-ring-1" />
                <span className="vds-avatar-ring vds-ring-robot vds-ring-2" />
              </>
            )}

            <div className={`vds-robot-avatar ${isRobotActive ? 'vds-robot-bob' : 'vds-idle-float'}`}>
              <svg viewBox="0 0 96 96" className="vds-robot-head-svg" aria-label="AI Voice Bot">
                <defs>
                  <linearGradient id="botShell" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#DBEAFE" />
                  </linearGradient>
                  <linearGradient id="botVisor" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0F172A" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </linearGradient>
                </defs>

                {/* Antenna */}
                <line x1="48" y1="12" x2="48" y2="24" stroke="#1E3A8A" strokeWidth="3.5" strokeLinecap="round" />
                {isRobotActive && (
                  <circle cx="48" cy="10" r="9" fill="#22D3EE" opacity="0.35" className="vds-antenna-pulse" />
                )}
                <circle cx="48" cy="10" r="4.5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="1.4" />

                {/* Side Ear Nodes */}
                <circle cx="15" cy="51" r="6.5" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="1.8" />
                <circle cx="81" cy="51" r="6.5" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="1.8" />

                {/* Robot Head */}
                <rect x="17" y="23" width="62" height="52" rx="19" fill="url(#botShell)" stroke="#93C5FD" strokeWidth="2" />

                {/* Visor */}
                <rect x="23" y="31" width="50" height="30" rx="11" fill="url(#botVisor)" />

                {/* Expressive Eyes */}
                {isRobotActive ? (
                  <g stroke="#38BDF8" strokeWidth="2.8" fill="none" strokeLinecap="round">
                    <path d="M31 44 Q36 37 41 44" />
                    <path d="M55 44 Q60 37 65 44" />
                  </g>
                ) : (
                  <g fill="#38BDF8" className="vds-robot-eyes-blink">
                    <rect x="32" y="39" width="9" height="8" rx="4" />
                    <rect x="55" y="39" width="9" height="8" rx="4" />
                  </g>
                )}

                {/* Speaking Mouth / Equalizer inside Visor */}
                {isRobotActive ? (
                  <g>
                    <rect x="39" y="51" width="3.5" height="6" rx="1.7" fill="#67E8F9" className="vds-mouth-bar-1" />
                    <rect x="44.5" y="49" width="3.5" height="8" rx="1.7" fill="#22D3EE" className="vds-mouth-bar-2" />
                    <rect x="50" y="50" width="3.5" height="7" rx="1.7" fill="#67E8F9" className="vds-mouth-bar-3" />
                    <rect x="55.5" y="51" width="3.5" height="5" rx="1.7" fill="#22D3EE" className="vds-mouth-bar-1" />
                  </g>
                ) : (
                  <path d="M42 53 Q48 57 54 53" fill="none" stroke="#67E8F9" strokeWidth="2.2" strokeLinecap="round" />
                )}

                {/* Neck & Collar */}
                <rect x="39" y="75" width="18" height="7" rx="3" fill="#1E3A8A" />
                <path d="M29 82 C29 79, 67 79, 67 82 L70 90 L26 90 Z" fill="url(#botShell)" stroke="#93C5FD" strokeWidth="1.6" />
              </svg>
            </div>
          </div>

          <div className="vds-card-meta">
            <span className="vds-card-title">{isRobotActive ? 'Answering...' : 'GSSSB AI Bot'}</span>
            <span className="vds-card-sub">{robotSubText}</span>
          </div>
        </div>
      </div>

      {/* Live Dictation Banner when Recording */}
      {isRecording && (
        <div className="vds-live-dictation">
          <div className="vds-live-dictation-header">
            <span className="vds-dot-ping" />
            <span>Live Speech Dictation ({recordingSeconds}s)</span>
          </div>
          <p className="vds-live-dictation-text">
            {liveTranscript || 'Listening... Speak your question clearly...'}
          </p>
        </div>
      )}

      {/* Bottom Status & Action Controls */}
      <div className="vds-footer-bar">
        <span className="vds-hint-text">
          {isRecording
            ? 'Click Applicant card or Send when finished'
            : mode === 'HUMAN_SENDING'
            ? 'Delivering question to GSSSB AI...'
            : isRobotActive
            ? 'AI assistant is speaking your answer'
            : language === 'gu'
            ? 'બોલવા માટે Applicant કાર્ડ અથવા બોલો પર ક્લિક કરો'
            : language === 'hi'
            ? 'बोलने के लिए Applicant कार्ड या बोलें पर क्लिक करें'
            : 'Click Applicant card or Speak to ask by voice'}
        </span>

        <div className="vds-controls-right">
          {(isPlayingAudio || isRobotActive) && (
            <>
              <span className="vds-voice-active-pill">
                <span className="vds-mini-eq">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Voice Active</span>
              </span>
              <button
                type="button"
                onClick={onStopAudio}
                className="vds-stop-pill"
                title="Stop voice playback"
              >
                <VolumeX className="vds-icon-sm" />
                <span>Stop</span>
              </button>
            </>
          )}

          {!isPlayingAudio && !isRobotActive && mode === 'HUMAN_SENDING' && (
            <span className="vds-voice-sending-pill">
              <Sparkles className="vds-icon-xs" />
              <span>Processing</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceDialogueStage;
