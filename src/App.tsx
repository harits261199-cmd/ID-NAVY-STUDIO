import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Map as MapIcon,
  Anchor,
  Home,
  Ruler,
  FileText,
  Film,
  Wrench,
  Bookmark,
  Settings,
  X,
  Download,
  Trash2,
} from 'lucide-react';
import { OrbCanvas } from './components/OrbCanvas';
import { MapsModule } from './components/MapsModule';
import { NavalModule } from './components/NavalModule';
import { SmartHomeModule } from './components/SmartHomeModule';
import { MeasureModule } from './components/MeasureModule';
import { DocsModule } from './components/DocsModule';
import { MediaModule } from './components/MediaModule';
import { ToolsModule } from './components/ToolsModule';
import { MemoryModule } from './components/MemoryModule';
import { SettingsModule } from './components/SettingsModule';
import { WatchHUD } from './components/WatchHUD';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { getDict, getLangMeta } from './utils/i18n';
import { probeHardware } from './utils/hardwareProfiler';
import { tryLocalCommand } from './utils/localCommandEngine';
import { speakText, stopSpeaking } from './utils/voiceEngine';
import type {
  AppSettings,
  ChatMessage,
  HardwareProfile,
  MemoryItem,
  ModuleId,
  OrbState,
  SmartDevice,
  SmartScene,
  TimerItem,
} from './types';

const STORAGE_KEY = 'idnavy_state_v2';

const DEFAULT_SETTINGS: AppSettings = {
  lang: 'id',
  theme: 'dark',
  persona: 'jarvis',
  netMode: 'hybrid',
  voiceEngine: 'hybrid',
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  computeBackend: 'auto',
  layoutMode: 'auto',
  wakeWord: 'id navy',
  continuousListen: false,
  fovHorizontalDeg: 64,
  cameraHeightM: 1.5,
  batterySaver: false,
  smartHomeBridgeUrl: '',
};

const DEFAULT_SMART_DEVICES: SmartDevice[] = [
  { id: 'd1', name: 'Lampu Ruang Tamu', room: 'Ruang Tamu', type: 'light', on: true, value: 80, unit: '%' },
  { id: 'd2', name: 'AC Ruang Tamu', room: 'Ruang Tamu', type: 'ac', on: true, value: 23, unit: '°C' },
  { id: 'd3', name: 'Smart TV Utama', room: 'Ruang Tamu', type: 'tv', on: false },
  { id: 'd4', name: 'Gorden Otomatis', room: 'Ruang Tamu', type: 'curtain', on: true, value: 70, unit: '%' },
  { id: 'd5', name: 'Lampu Kamar', room: 'Kamar Tidur', type: 'light', on: false, value: 45, unit: '%' },
  { id: 'd6', name: 'Kipas Angin', room: 'Kamar Tidur', type: 'fan', on: false, value: 50, unit: '%' },
  { id: 'd7', name: 'Kunci Pintu Depan', room: 'Keamanan', type: 'lock', on: true },
  { id: 'd8', name: 'Kamera Teras', room: 'Keamanan', type: 'camera', on: true },
];

const DEFAULT_SCENES: SmartScene[] = [
  {
    id: 's1',
    name: 'Siaga Malam',
    description: 'Redupkan lampu, kunci pintu, aktifkan kamera.',
    actions: { d1: { on: true, value: 20 }, d5: { on: false }, d7: { on: true }, d8: { on: true } },
  },
  {
    id: 's2',
    name: 'Berangkat Tugas',
    description: 'Matikan lampu, TV, AC dan kunci semua pintu.',
    actions: { d1: { on: false }, d2: { on: false }, d3: { on: false }, d5: { on: false }, d7: { on: true } },
  },
  {
    id: 's3',
    name: 'Mode Nyaman',
    description: 'Lampu 75%, AC 22°C, gorden terbuka.',
    actions: { d1: { on: true, value: 75 }, d2: { on: true, value: 22 }, d4: { on: true, value: 100 } },
  },
  {
    id: 's4',
    name: 'Matikan Semua',
    description: 'Nonaktifkan seluruh perangkat listrik non-keamanan.',
    actions: { d1: { on: false }, d2: { on: false }, d3: { on: false }, d5: { on: false }, d6: { on: false } },
  },
];

const INITIAL_HARDWARE: HardwareProfile = {
  deviceClass: 'desktop',
  cpuCores: 4,
  ramGB: null,
  gpuRenderer: 'Detecting...',
  hasWebGPU: false,
  hasWebGL: true,
  storageQuotaMB: null,
  storageUsedMB: null,
  batteryLevel: null,
  batteryCharging: null,
  networkType: 'online',
  screenWidth: 1440,
  screenHeight: 900,
  dpr: 1,
  touchCapable: false,
  hasCamera: true,
  hasMic: true,
  hasGyro: false,
  hasGeolocation: true,
  hasTorchSupport: false,
  recommendedBackend: 'webgl',
  orbParticles: 72,
  targetFps: 60,
  qualityTier: 'balanced',
};

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function App() {
  const isNetworkOnline = useOnlineStatus();
  const pwa = usePWAInstall();

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.messages) ? saved.messages : [];
    } catch {
      return [];
    }
  });

  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.memories) ? saved.memories : [];
    } catch {
      return [];
    }
  });

  const [timers, setTimers] = useState<TimerItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.timers) ? saved.timers : [];
    } catch {
      return [];
    }
  });

  const [smartDevices, setSmartDevices] = useState<SmartDevice[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Array.isArray(saved.smartDevices) && saved.smartDevices.length > 0
        ? saved.smartDevices
        : DEFAULT_SMART_DEVICES;
    } catch {
      return DEFAULT_SMART_DEVICES;
    }
  });

  const [hardware, setHardware] = useState<HardwareProfile>(INITIAL_HARDWARE);
  const [activeModule, setActiveModule] = useState<ModuleId | null>(null);
  const [input, setInput] = useState('');
  const [partialSpeech, setPartialSpeech] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [toast, setToast] = useState('');
  const [timerTick, setTimerTick] = useState(0);

  const recRef = useRef<SpeechRecLike | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const dict = useMemo(() => getDict(settings.lang), [settings.lang]);
  const langMeta = useMemo(() => getLangMeta(settings.lang), [settings.lang]);

  const effectiveOnline = settings.netMode !== 'offline' && isNetworkOnline;

  const orbState: OrbState = isListening
    ? 'listening'
    : isThinking
      ? 'thinking'
      : isSpeaking
        ? 'speaking'
        : !effectiveOnline
          ? 'offline'
          : 'idle';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2600);
  }, []);

  // Apply theme, persona, lang, RTL dir globally
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.lang;
    document.documentElement.dir = langMeta.rtl ? 'rtl' : 'ltr';
    document.body.dataset.persona = settings.persona;
  }, [settings.theme, settings.lang, settings.persona, langMeta.rtl]);

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ settings, messages: messages.slice(-60), memories, timers, smartDevices })
      );
    } catch {
      // storage quota guard
    }
  }, [settings, messages, memories, timers, smartDevices]);

  // Probe hardware dynamically
  useEffect(() => {
    let active = true;
    const runProbe = async () => {
      const profile = await probeHardware(settings.batterySaver);
      if (active) setHardware(profile);
    };
    void runProbe();
    const onResize = () => void runProbe();
    window.addEventListener('resize', onResize);
    return () => {
      active = false;
      window.removeEventListener('resize', onResize);
    };
  }, [settings.batterySaver]);

  // Timer tick & alert
  useEffect(() => {
    if (timers.length === 0) return;
    const id = window.setInterval(() => {
      setTimerTick((v) => v + 1);
      setTimers((prev) => {
        let changed = false;
        const next = prev.map((t) => {
          if (!t.done && Date.now() >= t.endAt) {
            changed = true;
            showToast(`Timer: ${t.label} ✓`);
            return { ...t, done: true };
          }
          return t;
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timers.length, showToast]);

  // Keep chat scrolled to latest
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isThinking]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const speak = useCallback(
    async (text: string, force = false) => {
      if (!force && !settings.autoSpeak) return;
      await speakText({
        text,
        persona: settings.persona,
        lang: settings.lang,
        engine: settings.voiceEngine,
        rate: settings.speechRate,
        pitch: settings.speechPitch,
        isOnline: effectiveOnline,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [settings.autoSpeak, settings.persona, settings.lang, settings.voiceEngine, settings.speechRate, settings.speechPitch, effectiveOnline]
  );

  const submitCommand = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      setInput('');
      setPartialSpeech('');

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        persona: settings.persona,
        timestamp: Date.now(),
        source: 'local',
      };
      setMessages((prev) => [...prev, userMsg]);

      // 1. Try instant local/offline command engine first
      const local = tryLocalCommand(text, settings.lang, settings.persona);
      if (local.handled) {
        let nextModule: ModuleId | undefined;
        if (local.action.type === 'open_module') {
          setActiveModule(local.action.module);
          nextModule = local.action.module;
        } else if (local.action.type === 'set_persona') {
          updateSettings({ persona: local.action.persona });
        } else if (local.action.type === 'set_lang') {
          updateSettings({ lang: local.action.lang });
        } else if (local.action.type === 'set_theme') {
          updateSettings({ theme: local.action.theme });
        } else if (local.action.type === 'create_timer') {
          const t: TimerItem = {
            id: `tm-${Date.now()}`,
            label: local.action.label,
            durationSec: local.action.seconds,
            endAt: Date.now() + local.action.seconds * 1000,
            done: false,
          };
          setTimers((prev) => [t, ...prev]);
        } else if (local.action.type === 'create_note') {
          const m: MemoryItem = {
            id: `m-${Date.now()}`,
            kind: 'note',
            title: local.action.title,
            content: local.action.content,
            group: 'Operasi',
            pinned: false,
            createdAt: Date.now(),
          };
          setMemories((prev) => [m, ...prev]);
        } else if (local.action.type === 'toggle_smart') {
          const target = local.action.target.toLowerCase();
          const newState = local.action.state;
          setSmartDevices((prev) =>
            prev.map((d) => {
              const hit =
                (target.includes('lampu') || target.includes('light')) && d.type === 'light' ||
                target === 'ac' && d.type === 'ac' ||
                target === 'tv' && d.type === 'tv' ||
                (target.includes('kipas') || target.includes('fan')) && d.type === 'fan' ||
                (target.includes('gorden') || target.includes('curtain')) && d.type === 'curtain' ||
                (target.includes('pintu') || target.includes('lock')) && d.type === 'lock';
              return hit ? { ...d, on: newState } : d;
            })
          );
        }

        const aiMsg: ChatMessage = {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: local.reply,
          persona: local.action.type === 'set_persona' ? local.action.persona : settings.persona,
          timestamp: Date.now(),
          source: 'local',
          complexity: 'instant',
          moduleLink: nextModule,
        };
        setMessages((prev) => [...prev, aiMsg]);
        void speak(local.reply);
        return;
      }

      // 2. If online & allowed, automatically escalate to Gemini with auto complexity tier
      if (effectiveOnline) {
        setIsThinking(true);
        try {
          const resp = await fetch('/api/ai/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: text,
              persona: settings.persona,
              lang: settings.lang,
              history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            }),
          });
          const data = await resp.json();
          if (resp.ok && data.reply) {
            const aiMsg: ChatMessage = {
              id: `a-${Date.now() + 1}`,
              role: 'assistant',
              text: data.reply,
              persona: settings.persona,
              timestamp: Date.now(),
              source: 'gemini',
              complexity: data.complexityTier || 'medium',
            };
            setMessages((prev) => [...prev, aiMsg]);
            void speak(data.reply);
          } else {
            const errText = data.error || (settings.lang === 'id' ? 'Gagal menghubungi otak AI daring.' : 'Unable to reach online AI engine.');
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now() + 1}`,
                role: 'assistant',
                text: errText,
                persona: settings.persona,
                timestamp: Date.now(),
                source: 'system',
              },
            ]);
          }
        } catch {
          const fallback = settings.lang === 'id'
            ? 'Koneksi terputus — ID NAVY tetap siaga dalam mode luring (hitung, timer, catatan, peta offline, rumah pintar, sandi NATO/Morse, dan konverter dokumen).'
            : 'Connection lost — ID NAVY remains ready offline for math, timers, notes, smart home, naval codes, and document tools.';
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now() + 1}`,
              role: 'assistant',
              text: fallback,
              persona: settings.persona,
              timestamp: Date.now(),
              source: 'system',
            },
          ]);
        } finally {
          setIsThinking(false);
        }
        return;
      }

      // 3. Offline fallback when user asks open-ended query in offline mode
      const offlineMsg = settings.lang === 'id'
        ? 'Mode luring aktif. Perintah perangkat, kalkulasi, catatan, timer, kompas, sandi NATO/Morse, rumah pintar, dan dokumen tetap berjalan instan tanpa internet.'
        : 'Offline mode active. Calculations, timers, notes, compass, NATO/Morse, smart home, and document tools work instantaneously offline.';
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: offlineMsg,
          persona: settings.persona,
          timestamp: Date.now(),
          source: 'local',
          complexity: 'instant',
        },
      ]);
      void speak(offlineMsg);
    },
    [settings.persona, settings.lang, effectiveOnline, messages, speak, updateSettings]
  );

  // Voice Recognition toggle
  const toggleListening = useCallback(() => {
    if (isListening) {
      try {
        recRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    stopSpeaking();
    const SpeechRecCtor = (
      window as unknown as {
        SpeechRecognition?: new () => SpeechRecLike;
        webkitSpeechRecognition?: new () => SpeechRecLike;
      }
    ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecLike }).webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      showToast(settings.lang === 'id' ? 'Browser ini belum mendukung dikte langsung — gunakan ketik atau Voice Note.' : 'Direct dictation unsupported here — type or use Voice Note.');
      return;
    }

    const rec = new SpeechRecCtor();
    rec.lang = langMeta.bcp47;
    rec.interimResults = true;
    rec.continuous = false;

    let finalBuf = '';
    rec.onresult = (ev) => {
      let interim = '';
      for (let i = 0; i < ev.results.length; i++) {
        const res = ev.results[i];
        if (res.isFinal) finalBuf += res[0].transcript;
        else interim += res[0].transcript;
      }
      setPartialSpeech(finalBuf || interim);
    };
    rec.onerror = () => {
      setIsListening(false);
      setPartialSpeech('');
    };
    rec.onend = () => {
      setIsListening(false);
      const captured = finalBuf.trim();
      if (captured) {
        void submitCommand(captured);
      } else {
        setPartialSpeech('');
      }
    };

    recRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  }, [isListening, langMeta.bcp47, settings.lang, showToast, submitCommand]);

  const handleExportBackup = () => {
    const payload = JSON.stringify({ version: '2.0', exportedAt: new Date().toISOString(), settings, memories, timers, smartDevices }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `id-navy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(settings.lang === 'id' ? 'Cadangan berhasil diunduh.' : 'Backup downloaded.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.settings) setSettings((prev) => ({ ...prev, ...parsed.settings }));
      if (Array.isArray(parsed.memories)) setMemories(parsed.memories);
      if (Array.isArray(parsed.smartDevices)) setSmartDevices(parsed.smartDevices);
      showToast(settings.lang === 'id' ? 'Cadangan berhasil dipulihkan.' : 'Backup restored.');
    } catch {
      showToast(settings.lang === 'id' ? 'File cadangan tidak valid.' : 'Invalid backup file.');
    }
  };

  const handleClearData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMessages([]);
    setMemories([]);
    setTimers([]);
    setSmartDevices(DEFAULT_SMART_DEVICES);
    showToast(settings.lang === 'id' ? 'Data lokal dibersihkan.' : 'Local data cleared.');
  };

  const activeWatchMode =
    settings.layoutMode === 'watch' ||
    (settings.layoutMode === 'auto' && hardware.deviceClass === 'watch');

  const lastReplyText = [...messages].reverse().find((m) => m.role === 'assistant')?.text || '';

  const activeTimersCount = timers.filter((t) => !t.done && t.endAt > Date.now()).length;
  void timerTick;

  if (activeWatchMode && !activeModule) {
    return (
      <WatchHUD
        persona={settings.persona}
        orbState={orbState}
        theme={settings.theme}
        hardware={hardware}
        isListening={isListening}
        onMicToggle={toggleListening}
        onTogglePersona={() => updateSettings({ persona: settings.persona === 'jarvis' ? 'friday' : 'jarvis' })}
        onOpenModule={(m) => setActiveModule(m)}
        onExitWatchMode={() => updateSettings({ layoutMode: 'desktop' })}
        lastReply={lastReplyText}
      />
    );
  }

  const moduleButtons: Array<{ id: ModuleId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'maps', label: dict.modules.maps, icon: MapIcon },
    { id: 'naval', label: dict.modules.naval, icon: Anchor },
    { id: 'smarthome', label: dict.modules.smarthome, icon: Home },
    { id: 'measure', label: dict.modules.measure, icon: Ruler },
    { id: 'docs', label: dict.modules.docs, icon: FileText },
    { id: 'media', label: dict.modules.media, icon: Film },
    { id: 'tools', label: dict.modules.tools, icon: Wrench },
    { id: 'memory', label: `${dict.modules.memory}${activeTimersCount ? ` (${activeTimersCount})` : ''}`, icon: Bookmark },
  ];

  const moduleTitle = activeModule ? dict.modules[activeModule] : '';

  return (
    <div className="fixed inset-0 hud-bg text-[var(--text)] flex flex-col overflow-hidden">
      {/* Subtle tactical grid backdrop */}
      <div className="pointer-events-none absolute inset-0 hud-grid opacity-35" />

      {/* Top Bar (3-zone contract: Wordmark | 4 concise nav links | 1 primary action) */}
      <header className="relative z-20 flex items-center justify-between gap-6 px-4 sm:px-6 h-14 border-b border-[var(--line)] bg-[var(--sheet)]/80 backdrop-blur-md shrink-0">
        <a
          href="#top"
          onClick={(e) => { e.preventDefault(); setActiveModule(null); }}
          className="font-display font-bold text-lg tracking-wider text-[var(--a1)] whitespace-nowrap shrink-0"
        >
          {dict.appName}
        </a>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[var(--muted)]">
          <button type="button" onClick={() => setActiveModule('maps')} className="hover:text-[var(--text)] transition whitespace-nowrap shrink-0">{dict.modules.maps}</button>
          <button type="button" onClick={() => setActiveModule('naval')} className="hover:text-[var(--text)] transition whitespace-nowrap shrink-0">{dict.modules.naval}</button>
          <button type="button" onClick={() => setActiveModule('smarthome')} className="hover:text-[var(--text)] transition whitespace-nowrap shrink-0">{dict.modules.smarthome}</button>
          <button type="button" onClick={() => setActiveModule('measure')} className="hover:text-[var(--text)] transition whitespace-nowrap shrink-0">{dict.modules.measure}</button>
        </nav>

        <button
          type="button"
          onClick={() => setActiveModule('settings')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition whitespace-nowrap shrink-0"
        >
          <Settings className="w-3.5 h-3.5" />
          {dict.modules.settings}
        </button>
      </header>

      {/* Main Command Stage */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center overflow-hidden px-3 sm:px-6 pt-3 pb-2 gap-2.5 max-w-5xl w-full mx-auto">
        {/* Holographic Orb Frame with flanking telemetry readouts */}
        <section className="relative w-full max-w-[760px] h-[195px] sm:h-[225px] hud-brackets flex items-center justify-center shrink-0">
          {/* Left telemetry */}
          <div className="hidden sm:flex flex-col gap-2.5 font-mono-tab text-[10px] absolute left-5 top-1/2 -translate-y-1/2">
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.device}</div>
              <div className="text-[var(--a1)] font-semibold">{hardware.deviceClass.toUpperCase()}</div>
            </div>
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.cpu}</div>
              <div className="text-[var(--text)] font-semibold">{hardware.cpuCores} CORES</div>
            </div>
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.ram}</div>
              <div className="text-[var(--text)] font-semibold">{hardware.ramGB ? `${hardware.ramGB} GB` : 'AUTO'}</div>
            </div>
          </div>

          {/* Clickable Interactive Orb */}
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              onClick={toggleListening}
              aria-label={isListening ? dict.stop : dict.listen}
              className="relative w-[140px] h-[140px] sm:w-[172px] sm:h-[172px] rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--a1)]"
            >
              <OrbCanvas
                persona={settings.persona}
                state={orbState}
                theme={settings.theme}
                particleCount={hardware.orbParticles}
                targetFps={hardware.targetFps}
                size={172}
              />
            </button>
            <div className="mt-1 font-mono-tab text-[11px] tracking-[0.28em] text-[var(--a1)] flex items-center gap-2">
              <span className="h-px w-5 bg-[var(--line2)]" />
              <span>{dict.states[orbState]}</span>
              <span className="h-px w-5 bg-[var(--line2)]" />
            </div>
          </div>

          {/* Right telemetry */}
          <div className="hidden sm:flex flex-col gap-2.5 font-mono-tab text-[10px] text-right absolute right-5 top-1/2 -translate-y-1/2">
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.mode}</div>
              <div className="text-[var(--a1)] font-semibold">{settings.persona.toUpperCase()}</div>
            </div>
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.net}</div>
              <div className={`font-semibold ${effectiveOnline ? 'text-emerald-400' : 'text-amber-300'}`}>
                {effectiveOnline ? 'ONLINE' : 'OFFLINE'}
              </div>
            </div>
            <div>
              <div className="text-[var(--faint)] tracking-widest">{dict.tele.voice}</div>
              <div className="text-[var(--text)] font-semibold">{settings.autoSpeak ? 'ON' : 'MUTED'}</div>
            </div>
          </div>
        </section>

        {/* Live partial speech transcript */}
        {partialSpeech && (
          <div className="text-center text-sm text-[var(--a1)] font-medium px-3 animate-rise">
            “{partialSpeech}”
          </div>
        )}

        {/* Workspace toolbar: Persona switch, Voice toggle, Install CTA */}
        <div className="w-full max-w-[760px] mt-1 flex items-center justify-between gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/25 border border-[var(--line)]">
            <button
              type="button"
              onClick={() => updateSettings({ persona: 'jarvis' })}
              className={`px-3 py-1 rounded text-xs font-display font-semibold tracking-wider transition whitespace-nowrap ${
                settings.persona === 'jarvis' ? 'bg-[var(--a1)] text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              JARVIS
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ persona: 'friday' })}
              className={`px-3 py-1 rounded text-xs font-display font-semibold tracking-wider transition whitespace-nowrap ${
                settings.persona === 'friday' ? 'bg-[var(--a1)] text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              FRIDAY
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {pwa.isInstallable && !pwa.isInstalled && (
              <button
                type="button"
                onClick={() => void pwa.install()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line2)] text-[11px] font-medium text-[var(--a1)] hover:border-[var(--a1)] transition whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Install
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                updateSettings({ autoSpeak: !settings.autoSpeak });
              }}
              aria-pressed={settings.autoSpeak}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--line)] text-[11px] text-[var(--muted)] hover:text-[var(--text)] transition whitespace-nowrap"
            >
              {settings.autoSpeak ? <Volume2 className="w-3.5 h-3.5 text-[var(--a1)]" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{settings.autoSpeak ? dict.voiceOn : dict.voiceOff}</span>
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                aria-label={dict.clearChat}
                className="p-1.5 rounded-lg border border-[var(--line)] text-[var(--muted)] hover:text-rose-400 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Transcript Area */}
        <section className="w-full max-w-[760px] flex-1 min-h-0 overflow-y-auto px-1 py-2 flex flex-col gap-2.5">
          {messages.length === 0 ? (
            <div className="m-auto text-center max-w-md px-4 flex flex-col items-center gap-3">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)]">
                {dict.welcomeTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {dict.welcomeBody}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {dict.quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void submitCommand(chip)}
                    className="px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--text)] hover:border-[var(--a1)] transition whitespace-nowrap"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col animate-rise ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] px-3.5 py-2.5 text-sm border break-words ${
                    m.role === 'user'
                      ? 'rounded-2xl rounded-br-sm bg-[var(--a1)]/15 border-[var(--a1)]/45 text-[var(--text)]'
                      : 'rounded-2xl rounded-bl-sm glass-panel text-[var(--text)]'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-relaxed m-0">{m.text}</p>
                  {m.role === 'assistant' && (
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] font-mono-tab text-[var(--faint)]">
                      <span>{m.persona.toUpperCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span>{m.source === 'gemini' ? 'CLOUD AI' : 'LOCAL'}</span>
                      {m.complexity && m.complexity !== 'instant' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{m.complexity.toUpperCase()}</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => void speak(m.text, true)}
                        className="ml-auto text-[var(--a1)] hover:underline"
                      >
                        Speak
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {isThinking && (
            <div className="flex items-start animate-rise">
              <div className="px-3.5 py-2 rounded-2xl rounded-bl-sm glass-panel text-xs font-mono-tab text-[var(--a1)]">
                {settings.persona.toUpperCase()} · {dict.states.thinking}...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </section>

        {/* Bottom Command Input + Module Dock */}
        <footer className="w-full max-w-[920px] shrink-0 flex flex-col items-center gap-2 pt-1 pb-[calc(var(--sb)+6px)]">
          {/* Quick Modules Bar */}
          <div className="w-full flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto sm:flex-wrap pb-0.5">
            {moduleButtons.map((mb) => {
              const Icon = mb.icon;
              return (
                <button
                  key={mb.id}
                  type="button"
                  onClick={() => setActiveModule(mb.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--a1)] text-[11px] font-medium text-[var(--text)] transition whitespace-nowrap shrink-0"
                >
                  <Icon className="w-3.5 h-3.5 text-[var(--a1)]" />
                  {mb.label}
                </button>
              );
            })}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitCommand(input);
            }}
            className="w-full max-w-[760px] flex items-center gap-2 p-1.5 rounded-xl glass-panel-strong"
          >
            <button
              type="button"
              onClick={toggleListening}
              aria-label={isListening ? dict.stop : dict.listen}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition shrink-0 ${
                isListening
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/5 text-[var(--a1)] hover:bg-white/10'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? dict.listeningNow : dict.inputPlaceholder}
              className="flex-1 min-w-0 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--faint)] outline-none px-1"
            />

            <button
              type="submit"
              aria-label={dict.send}
              className="w-10 h-10 rounded-lg bg-[var(--a1)] text-[var(--ink)] flex items-center justify-center hover:opacity-90 transition shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </footer>
      </main>

      {/* Active Module Overlay Sheet */}
      {activeModule && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={moduleTitle}
        >
          <div className="w-full sm:max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-[var(--line2)] bg-[var(--sheet)] shadow-2xl overflow-hidden animate-rise">
            <div className="flex items-center justify-between px-4 sm:px-5 h-14 border-b border-[var(--line)] shrink-0">
              <h2 className="font-display font-bold text-base text-[var(--a1)] tracking-wide">
                {moduleTitle}
              </h2>
              <button
                type="button"
                aria-label={dict.close}
                onClick={() => setActiveModule(null)}
                className="w-9 h-9 rounded-lg border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--a1)] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto flex-1">
              {activeModule === 'maps' && <MapsModule lang={settings.lang} isOnline={effectiveOnline} />}
              {activeModule === 'naval' && <NavalModule lang={settings.lang} />}
              {activeModule === 'smarthome' && (
                <SmartHomeModule
                  lang={settings.lang}
                  devices={smartDevices}
                  scenes={DEFAULT_SCENES}
                  bridgeUrl={settings.smartHomeBridgeUrl}
                  onToggleDevice={(id) =>
                    setSmartDevices((prev) => prev.map((d) => (d.id === id ? { ...d, on: !d.on } : d)))
                  }
                  onChangeValue={(id, value) =>
                    setSmartDevices((prev) => prev.map((d) => (d.id === id ? { ...d, value } : d)))
                  }
                  onApplyScene={(scene) => {
                    setSmartDevices((prev) =>
                      prev.map((d) => {
                        const act = scene.actions[d.id];
                        return act ? { ...d, on: act.on, value: act.value ?? d.value } : d;
                      })
                    );
                    showToast(`${scene.name} ✓`);
                  }}
                />
              )}
              {activeModule === 'measure' && <MeasureModule lang={settings.lang} fovDeg={settings.fovHorizontalDeg} />}
              {activeModule === 'docs' && <DocsModule lang={settings.lang} />}
              {activeModule === 'media' && <MediaModule lang={settings.lang} isOnline={effectiveOnline} />}
              {activeModule === 'tools' && <ToolsModule lang={settings.lang} />}
              {activeModule === 'memory' && (
                <MemoryModule
                  lang={settings.lang}
                  items={memories}
                  timers={timers}
                  onAddItem={(kind, title, content, group) =>
                    setMemories((prev) => [
                      { id: `m-${Date.now()}`, kind, title, content, group, pinned: false, createdAt: Date.now() },
                      ...prev,
                    ])
                  }
                  onTogglePin={(id) =>
                    setMemories((prev) => prev.map((i) => (i.id === id ? { ...i, pinned: !i.pinned } : i)))
                  }
                  onDeleteItem={(id) => setMemories((prev) => prev.filter((i) => i.id !== id))}
                  onDeleteTimer={(id) => setTimers((prev) => prev.filter((t) => t.id !== id))}
                  onAddTimer={(seconds, label) =>
                    setTimers((prev) => [
                      { id: `tm-${Date.now()}`, label, durationSec: seconds, endAt: Date.now() + seconds * 1000, done: false },
                      ...prev,
                    ])
                  }
                />
              )}
              {activeModule === 'settings' && (
                <SettingsModule
                  settings={settings}
                  hardware={hardware}
                  isOnline={effectiveOnline}
                  onUpdate={updateSettings}
                  onTestVoice={() =>
                    void speak(
                      settings.persona === 'friday' ? dict.speakSampleFriday : dict.speakSampleJarvis,
                      true
                    )
                  }
                  onExportBackup={handleExportBackup}
                  onImportBackup={(f) => void handleImportBackup(f)}
                  onClearData={handleClearData}
                  pwa={pwa}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ephemeral toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-lg bg-[var(--sheet)] border border-[var(--a1)] text-xs font-medium text-[var(--text)] shadow-xl animate-rise">
          {toast}
        </div>
      )}
    </div>
  );
}
