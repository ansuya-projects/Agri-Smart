import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { StatusPill } from '../components/StatusPill';
import { useApp } from '../context/AppContext';
import { ORIGINS } from '../data/agriData';
import {
  ASSISTANT_COPY,
  ASSISTANT_LANGUAGES,
  buildAssistantReply,
} from '../lib/assistantEngine';

const WAVE_BARS = [28, 62, 44, 88, 52, 95, 68, 40, 82, 58, 74, 34];

function playToneCue(freq = 520, durationMs = 90) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    setTimeout(() => ctx.close().catch(() => {}), durationMs + 60);
  } catch {
    // Ignore audio context restrictions
  }
}

function findBestVoice(voices, bcp47) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const exact = voices.find((v) => v.lang?.toLowerCase() === bcp47.toLowerCase());
  if (exact) return exact;
  const prefix = bcp47.split('-')[0].toLowerCase();
  return voices.find((v) => v.lang?.toLowerCase().startsWith(prefix)) || null;
}

export function AIFarmerAssistant() {
  const { language, setLanguage, selectedCrop, selectedDate, csvRows } = useApp();

  const [assistantLang, setAssistantLang] = useState(() =>
    ASSISTANT_LANGUAGES.some((l) => l.code === language) ? language : 'en'
  );
  const [originId, setOriginId] = useState('hubballi');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [
    {
      id: 'm_welcome',
      role: 'assistant',
      lang: ASSISTANT_LANGUAGES.some((l) => l.code === language) ? language : 'en',
      text: ASSISTANT_COPY[ASSISTANT_LANGUAGES.some((l) => l.code === language) ? language : 'en'].greeting,
    },
  ]);

  // Voice & Simulator state
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [isListening, setIsListening] = useState(false);
  const [micStatus, setMicStatus] = useState('');
  const [simState, setSimState] = useState('idle'); // 'idle' | 'listening'
  const [simTranscript, setSimTranscript] = useState('');
  const [customVoiceText, setCustomVoiceText] = useState(
    () => ASSISTANT_COPY[ASSISTANT_LANGUAGES.some((l) => l.code === language) ? language : 'en'].voiceScenarios[0].text
  );
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [speakingMode, setSpeakingMode] = useState(''); // 'browser-tts' | 'simulated-voice' | ''
  const [speechProgress, setSpeechProgress] = useState(0);
  const [voices, setVoices] = useState([]);

  const recognitionRef = useRef(null);
  const simTimersRef = useRef([]);
  const ttsTimerRef = useRef(null);
  const chatScrollRef = useRef(null);

  const copy = ASSISTANT_COPY[assistantLang] || ASSISTANT_COPY.en;
  const langMeta = useMemo(
    () => ASSISTANT_LANGUAGES.find((l) => l.code === assistantLang) || ASSISTANT_LANGUAGES[0],
    [assistantLang]
  );

  // Sync if global header EN / KN toggle changes
  useEffect(() => {
    if (language === 'en' || language === 'kn') {
      setAssistantLang((prev) => (prev === 'en' || prev === 'kn' ? language : prev));
    }
  }, [language]);

  // Load SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  const clearSimTimers = useCallback(() => {
    simTimersRef.current.forEach((id) => clearTimeout(id));
    simTimersRef.current = [];
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsTimerRef.current) {
      clearInterval(ttsTimerRef.current);
      ttsTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setSpeakingMsgId(null);
    setSpeakingMode('');
    setSpeechProgress(0);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSimTimers();
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [clearSimTimers, stopSpeaking]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, simTranscript]);

  const speakMessage = useCallback(
    (msgId, text, msgLang) => {
      stopSpeaking();
      const targetMeta =
        ASSISTANT_LANGUAGES.find((l) => l.code === msgLang) || langMeta;
      const canUseTts = typeof window !== 'undefined' && 'speechSynthesis' in window;
      const matchedVoice = canUseTts ? findBestVoice(voices, targetMeta.bcp47) : null;

      setSpeakingMsgId(msgId);
      setSpeechProgress(5);

      if (canUseTts && (matchedVoice || msgLang === 'en')) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = targetMeta.bcp47;
          if (matchedVoice) utterance.voice = matchedVoice;
          utterance.rate = voiceRate;
          setSpeakingMode('browser-tts');

          const estimatedMs = Math.max(2200, Math.round((text.length * 65) / voiceRate));
          const startedAt = Date.now();
          ttsTimerRef.current = setInterval(() => {
            const pct = Math.min(95, Math.round(((Date.now() - startedAt) / estimatedMs) * 100));
            setSpeechProgress(pct);
          }, 120);

          utterance.onend = () => stopSpeaking();
          utterance.onerror = () => stopSpeaking();
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Fall through to simulated caption playback
        }
      }

      // Simulated Voice Playback fallback (when regional OS TTS voice pack isn't installed)
      setSpeakingMode('simulated-voice');
      playToneCue(640, 85);
      const totalMs = Math.max(2400, Math.round((text.length * 55) / voiceRate));
      const startedAt = Date.now();
      ttsTimerRef.current = setInterval(() => {
        const pct = Math.min(100, Math.round(((Date.now() - startedAt) / totalMs) * 100));
        setSpeechProgress(pct);
        if (pct >= 100) {
          stopSpeaking();
        }
      }, 90);
    },
    [langMeta, stopSpeaking, voiceRate, voices]
  );

  const handleLanguageSelect = (code) => {
    stopSpeaking();
    setAssistantLang(code);
    if (code === 'en' || code === 'kn') {
      setLanguage(code);
    }
    const nextCopy = ASSISTANT_COPY[code] || ASSISTANT_COPY.en;
    setCustomVoiceText(nextCopy.voiceScenarios[0].text);
    setMessages((prev) => [
      ...prev,
      {
        id: `m_lang_${Date.now()}`,
        role: 'assistant',
        lang: code,
        text: nextCopy.greeting,
      },
    ]);
  };

  const handleSend = useCallback(
    (textToSend, options = {}) => {
      const clean = (textToSend ?? input).trim();
      if (!clean) return;

      const reply = buildAssistantReply({
        query: clean,
        selectedLanguage: options.forceLang || assistantLang,
        selectedCrop,
        originId,
        selectedDate,
        csvRows,
      });

      const userMsgId = `u_${Date.now()}`;
      const replyMsgId = `a_${Date.now()}_r`;

      if (reply.lang !== assistantLang) {
        setAssistantLang(reply.lang);
      }

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: 'user', lang: reply.lang, viaVoice: Boolean(options.viaVoice), text: clean },
        {
          id: replyMsgId,
          role: 'assistant',
          lang: reply.lang,
          cropName: reply.crop.shortName,
          marketName: reply.topMarket.shortName,
          text: reply.text,
        },
      ]);

      if (textToSend === undefined) setInput('');
      if (autoSpeak || options.speakReply) {
        speakMessage(replyMsgId, reply.text, reply.lang);
      }
    },
    [assistantLang, autoSpeak, csvRows, input, originId, selectedCrop, selectedDate, speakMessage]
  );

  const handleMicToggle = () => {
    setMicStatus('');
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setMicStatus('Live browser microphone speech-to-text is unavailable in this browser. Use the Voice Simulator panel instead.');
      return;
    }

    try {
      stopSpeaking();
      const recognition = new SpeechRecognition();
      recognition.lang = langMeta.bcp47;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      let latestFinal = '';
      recognition.onstart = () => {
        setIsListening(true);
        playToneCue(520, 80);
      };
      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            latestFinal += `${transcript} `;
          } else {
            interim += transcript;
          }
        }
        setInput((latestFinal + interim).trim());
      };
      recognition.onerror = (ev) => {
        setIsListening(false);
        setMicStatus(
          ev.error === 'not-allowed'
            ? 'Microphone permission was blocked. Allow mic access or use the Voice Simulator.'
            : `Mic input ended (${ev.error}). You can type or run the Voice Simulator.`
        );
      };
      recognition.onend = () => {
        setIsListening(false);
        if (latestFinal.trim()) {
          handleSend(latestFinal.trim(), { viaVoice: true, speakReply: true });
          setInput('');
        }
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setMicStatus('Could not start microphone capture. Use the Voice Simulator panel instead.');
    }
  };

  const runVoiceSimulation = (phrase) => {
    const clean = (phrase || customVoiceText || '').trim();
    if (!clean) return;

    clearSimTimers();
    stopSpeaking();
    setMicStatus('');
    setSimState('listening');
    setSimTranscript('');
    playToneCue(480, 90);

    const words = clean.split(/\s+/);
    const stepMs = Math.max(80, Math.min(180, Math.round(1300 / Math.max(1, words.length))));

    words.forEach((_, idx) => {
      const t = setTimeout(() => {
        setSimTranscript(words.slice(0, idx + 1).join(' '));
      }, (idx + 1) * stepMs);
      simTimersRef.current.push(t);
    });

    const finishTimer = setTimeout(() => {
      setSimState('idle');
      setSimTranscript('');
      handleSend(clean, { viaVoice: true, speakReply: true });
    }, (words.length + 2) * stepMs);
    simTimersRef.current.push(finishTimer);
  };

  const statusLabel =
    simState === 'listening'
      ? copy.liveStateSimulating
      : isListening
      ? copy.liveStateListening
      : speakingMsgId
      ? copy.liveStateSpeaking
      : copy.liveStateReady;

  const statusTone =
    simState === 'listening' || isListening
      ? 'warning'
      : speakingMsgId
      ? 'accent'
      : 'success';

  const activeRegionalVoiceAvailable = useMemo(
    () => Boolean(findBestVoice(voices, langMeta.bcp47)),
    [langMeta.bcp47, voices]
  );

  return (
    <AppShell>
      {/* Header & Multi-Language Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">{copy.pageTitle}</h1>
          <p className="font-body text-body-md text-on-surface-variant">{copy.pageSubtitle}</p>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 rounded-md bg-surface border border-outline-variant p-1 self-start lg:self-auto"
          role="group"
          aria-label="Assistant Language"
        >
          {ASSISTANT_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => handleLanguageSelect(l.code)}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
                assistantLang === l.code
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {l.nativeLabel}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Chat Interface */}
        <article className="xl:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm flex flex-col">
          <header className="px-4 sm:px-6 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">smart_toy</span>
              </span>
              <div>
                <h2 className="font-headline text-title-md text-on-surface">AgriSmart Assistant</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {langMeta.nativeLabel} ({langMeta.bcp47}) • Live market &amp; forecast engine
                </p>
              </div>
            </div>
            <StatusPill tone={statusTone}>{statusLabel}</StatusPill>
          </header>

          {/* Messages */}
          <div ref={chatScrollRef} className="p-4 sm:p-6 flex flex-col gap-4 max-h-[460px] overflow-y-auto">
            {messages.map((m) => {
              const isSpeakingThis = speakingMsgId === m.id;
              const msgLangMeta = ASSISTANT_LANGUAGES.find((l) => l.code === m.lang) || langMeta;

              if (m.role === 'user') {
                return (
                  <div key={m.id} className="flex items-start justify-end gap-2">
                    <div className="p-3.5 rounded-md bg-primary text-on-primary max-w-lg flex flex-col gap-1">
                      {m.viaVoice && (
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-primary-container">
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">graphic_eq</span>
                          Voice Query ({msgLangMeta.nativeLabel})
                        </span>
                      )}
                      <p className="font-body text-body-md">{m.text}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={m.id} className="flex items-start gap-3 max-w-2xl">
                  <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">smart_toy</span>
                  </span>
                  <div className="p-4 rounded-md bg-surface-container-low text-on-surface flex flex-col gap-2.5 flex-1">
                    <p className="font-body text-body-md">{m.text}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-outline-variant/60">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-surface border border-outline-variant font-label text-label-sm text-on-surface-variant">
                          {msgLangMeta.nativeLabel}
                        </span>
                        {m.cropName && m.marketName && (
                          <span className="px-2 py-0.5 rounded bg-primary-container/60 font-label text-label-sm text-on-primary-container">
                            {m.cropName} • {m.marketName}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          isSpeakingThis ? stopSpeaking() : speakMessage(m.id, m.text, m.lang || assistantLang)
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-label text-label-sm transition-colors duration-state-change ${
                          isSpeakingThis
                            ? 'border-accent bg-accent-container text-on-accent-container'
                            : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {isSpeakingThis ? 'stop_circle' : 'volume_up'}
                        </span>
                        <span>{isSpeakingThis ? copy.stopLabel : copy.listenLabel}</span>
                      </button>
                    </div>

                    {isSpeakingThis && (
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between font-label text-label-sm text-accent">
                          <span>
                            {speakingMode === 'browser-tts'
                              ? `Speaking (${msgLangMeta.bcp47})`
                              : `Simulated Voice Playback (${msgLangMeta.nativeLabel})`}
                          </span>
                          <span className="font-mono tabular-nums">{speechProgress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-accent transition-all duration-state-change"
                            style={{ width: `${speechProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Live Simulated Speech-to-Text Bubble */}
            {simState === 'listening' && (
              <div className="flex items-start justify-end gap-2">
                <div className="p-3.5 rounded-md border border-dashed border-primary bg-primary-container/50 text-on-surface max-w-lg flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-end gap-0.5 h-4" aria-hidden="true">
                      {WAVE_BARS.slice(0, 6).map((h, i) => (
                        <span
                          key={i}
                          className="w-1 rounded-full bg-primary animate-pulse"
                          style={{ height: `${Math.max(25, h)}%` }}
                        />
                      ))}
                    </span>
                    <span className="font-label text-label-sm text-primary">
                      Simulated Farmer Mic ({langMeta.bcp47})...
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface">{simTranscript || '...'}</p>
                </div>
              </div>
            )}
          </div>

          {micStatus && (
            <div className="mx-4 mb-2 p-2.5 rounded bg-warning-container text-on-warning-container font-body text-body-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">info</span>
              <span>{micStatus}</span>
            </div>
          )}

          {/* Input Bar */}
          <form
            className="p-3 sm:p-4 border-t border-outline-variant flex flex-wrap sm:flex-nowrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.placeholder}
              aria-label="Ask AgriSmart AI Assistant"
              className="flex-1 min-w-[200px] min-h-[44px] rounded border border-outline-variant bg-background px-3.5 py-2.5 text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              onClick={handleMicToggle}
              aria-pressed={isListening}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded border font-label text-label-md transition-colors duration-state-change shrink-0 ${
                isListening
                  ? 'bg-error text-on-error border-error'
                  : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isListening ? 'mic_off' : 'mic'}
              </span>
              <span>{isListening ? copy.listeningBtn : copy.speakBtn}</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
              <span>{copy.askBtn}</span>
            </button>
          </form>
        </article>

        {/* Right Column: Voice Simulator + Suggested Questions */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          {/* Farmer Voice Simulator */}
          <section className="bg-surface border border-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">record_voice_over</span>
                </span>
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">{copy.voiceSimTitle}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">{copy.voiceSimDesc}</p>
                </div>
              </div>
              <StatusPill tone={activeRegionalVoiceAvailable ? 'success' : 'accent'}>
                {activeRegionalVoiceAvailable ? 'Native TTS' : 'Sim Voice'}
              </StatusPill>
            </div>

            {/* Waveform Visualizer */}
            <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3">
              <div className="flex items-end gap-1 h-8" aria-hidden="true">
                {WAVE_BARS.map((height, idx) => {
                  const active = simState === 'listening' || isListening || Boolean(speakingMsgId);
                  return (
                    <span
                      key={idx}
                      className={`w-1.5 rounded-full transition-all duration-state-change ${
                        active ? 'bg-primary animate-pulse' : 'bg-outline/40'
                      }`}
                      style={{ height: active ? `${height}%` : '24%' }}
                    />
                  );
                })}
              </div>
              <div className="text-right">
                <p className="font-label text-label-md text-on-surface">{langMeta.label} ({langMeta.nativeLabel})</p>
                <p className="font-mono text-mono-md text-on-surface-variant">{langMeta.bcp47}</p>
              </div>
            </div>

            {/* Origin & Voice Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{copy.originLabel}</span>
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="rounded border border-outline-variant bg-background px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {ORIGINS.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{copy.speedLabel}</span>
                <select
                  value={voiceRate}
                  onChange={(e) => setVoiceRate(Number(e.target.value))}
                  className="rounded border border-outline-variant bg-background px-3 py-2 text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value={0.85}>0.85x (Slow / Clear)</option>
                  <option value={1}>1.0x (Normal)</option>
                  <option value={1.15}>1.15x (Fast)</option>
                </select>
              </label>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="rounded border-outline text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface">{copy.autoSpeakLabel}</span>
            </label>

            {/* Quick Voice Clips */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {copy.voiceScenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setCustomVoiceText(sc.text);
                    runVoiceSimulation(sc.text);
                  }}
                  className="text-left p-2.5 rounded border border-outline-variant bg-surface hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center justify-between gap-2"
                >
                  <span className="font-label text-label-md text-on-surface truncate">{sc.label}</span>
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0" aria-hidden="true">
                    play_arrow
                  </span>
                </button>
              ))}
            </div>

            {/* Custom Spoken Phrase Simulator */}
            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">{copy.customVoiceLabel}</span>
                <textarea
                  rows={2}
                  value={customVoiceText}
                  onChange={(e) => setCustomVoiceText(e.target.value)}
                  placeholder={copy.customVoicePlaceholder}
                  className="w-full rounded border border-outline-variant bg-background px-3 py-2 text-body-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <button
                type="button"
                disabled={simState === 'listening' || !customVoiceText.trim()}
                onClick={() => runVoiceSimulation(customVoiceText)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary disabled:opacity-60 font-label text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">graphic_eq</span>
                <span>{simState === 'listening' ? copy.liveStateSimulating : copy.simulateBtn}</span>
              </button>
            </div>
          </section>

          {/* Suggested Questions */}
          <aside className="bg-surface border border-outline-variant rounded-md p-5 sm:p-6 shadow-sm flex flex-col gap-3.5">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">{copy.suggestedTitle}</h2>
              <p className="font-body text-body-sm text-on-surface-variant">{copy.suggestedDesc}</p>
            </div>

            <div className="flex flex-col gap-2">
              {copy.presets.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="text-left p-3 rounded border border-outline-variant hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change flex items-center justify-between gap-2"
                >
                  <span className="font-label text-label-md text-on-surface">{q}</span>
                  <span className="material-symbols-outlined text-primary text-[18px] shrink-0" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </AppShell>
  );
}
