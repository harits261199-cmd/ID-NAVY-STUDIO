import type { LangCode, Persona, VoiceEngine } from '../types';
import { getLangMeta } from './i18n';

let activeAudio: HTMLAudioElement | null = null;

export function stopSpeaking(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function pickBestSystemVoice(lang: LangCode, persona: Persona): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const bcp47 = getLangMeta(lang).bcp47.toLowerCase();
  const base = bcp47.split('-')[0];
  const matches = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  const pool = matches.length > 0 ? matches : voices;

  const isFriday = persona === 'friday';
  const maleHints = ['male', 'david', 'daniel', 'george', 'arthur', 'oliver', 'rishi', 'ardh', 'andika', 'budi', 'google uk english male'];
  const femaleHints = ['female', 'zira', 'samantha', 'karen', 'moira', 'fiona', 'serena', 'gadis', 'damayanti', 'google uk english female', 'siti'];

  const hints = isFriday ? femaleHints : maleHints;
  const preferred = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  if (preferred) return preferred;

  // Prefer natural/enhanced voices
  const natural = pool.find((v) => /natural|enhanced|premium|neural/i.test(v.name));
  return natural || pool[0] || null;
}

export interface SpeakOptions {
  text: string;
  persona: Persona;
  lang: LangCode;
  engine: VoiceEngine;
  rate: number;
  pitch: number;
  isOnline: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

export async function speakText(opts: SpeakOptions): Promise<'neural' | 'system' | 'silent'> {
  stopSpeaking();
  const clean = opts.text.replace(/[#*_`>~]/g, '').trim();
  if (!clean) {
    opts.onEnd?.();
    return 'silent';
  }

  // Try neural Gemini TTS first when online and engine allows it
  if (opts.isOnline && (opts.engine === 'hybrid' || opts.engine === 'neural')) {
    try {
      const resp = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          persona: opts.persona,
          lang: opts.lang,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          const audio = new Audio(url);
          audio.playbackRate = Math.min(1.5, Math.max(0.75, opts.rate));
          activeAudio = audio;
          opts.onStart?.();
          audio.onended = () => {
            if (activeAudio === audio) activeAudio = null;
            opts.onEnd?.();
          };
          audio.onerror = () => {
            if (activeAudio === audio) activeAudio = null;
            opts.onEnd?.();
          };
          await audio.play();
          return 'neural';
        }
      }
    } catch {
      // Gracefully fall through to device SpeechSynthesis
    }
  }

  // Fallback to tuned device SpeechSynthesis (works 100% offline on every device)
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(clean);
      const bcp47 = getLangMeta(opts.lang).bcp47;
      utter.lang = bcp47;
      const chosen = pickBestSystemVoice(opts.lang, opts.persona);
      if (chosen) utter.voice = chosen;

      // Subtle JARVIS / FRIDAY cadence tuning
      utter.rate = opts.persona === 'friday' ? Math.min(1.4, opts.rate * 1.05) : opts.rate * 0.96;
      utter.pitch = opts.persona === 'friday' ? Math.min(1.4, opts.pitch * 1.08) : Math.max(0.65, opts.pitch * 0.92);

      utter.onstart = () => opts.onStart?.();
      utter.onend = () => {
        opts.onEnd?.();
        resolve('system');
      };
      utter.onerror = () => {
        opts.onEnd?.();
        resolve('system');
      };

      try {
        window.speechSynthesis.speak(utter);
      } catch {
        opts.onEnd?.();
        resolve('silent');
      }
    });
  }

  opts.onEnd?.();
  return 'silent';
}
