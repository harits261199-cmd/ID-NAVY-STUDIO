import type { LangCode, ModuleId, Persona } from '../types';
import { encodeMorse, toNatoPhonetic } from './navalUtils';

export type LocalAction =
  | { type: 'open_module'; module: ModuleId }
  | { type: 'set_persona'; persona: Persona }
  | { type: 'set_lang'; lang: LangCode }
  | { type: 'set_theme'; theme: 'dark' | 'light' }
  | { type: 'create_timer'; seconds: number; label: string }
  | { type: 'create_note'; title: string; content: string }
  | { type: 'toggle_smart'; target: string; state: boolean }
  | { type: 'none' };

export interface LocalCommandResult {
  handled: boolean;
  reply: string;
  action: LocalAction;
}

function safeEvalArithmetic(expr: string): number | null {
  const cleaned = expr.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').trim();
  if (!/^[0-9+\-*/().\s%]+$/.test(cleaned)) return null;
  if (!/\d/.test(cleaned)) return null;
  try {
    const val = Function(`"use strict"; return (${cleaned});`)();
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Number(val.toFixed(6));
    }
    return null;
  } catch {
    return null;
  }
}

export function tryLocalCommand(rawText: string, lang: LangCode, persona: Persona): LocalCommandResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const isId = lang === 'id' || lang === 'ms';

  // 1. Persona switching
  if (/\b(friday|ganti ke friday|switch to friday|aktifkan friday)\b/i.test(lower) && (lower.includes('ganti') || lower.includes('switch') || lower.includes('aktif') || lower.includes('use') || lower === 'friday')) {
    return {
      handled: true,
      reply: isId ? 'Persona dialihkan ke FRIDAY. Semua suara dan tampilan siap.' : 'Switched to FRIDAY. Voice and interface updated.',
      action: { type: 'set_persona', persona: 'friday' },
    };
  }
  if (/\b(jarvis|ganti ke jarvis|switch to jarvis|aktifkan jarvis)\b/i.test(lower) && (lower.includes('ganti') || lower.includes('switch') || lower.includes('aktif') || lower.includes('use') || lower === 'jarvis')) {
    return {
      handled: true,
      reply: isId ? 'Persona dialihkan ke JARVIS. Siap menerima perintah.' : 'Switched to JARVIS. Standing by for orders.',
      action: { type: 'set_persona', persona: 'jarvis' },
    };
  }

  // 2. Language switching
  if (/(bahasa inggris|english mode|switch to english|change language to english)/i.test(lower)) {
    return { handled: true, reply: 'Language switched to English across all menus and voice.', action: { type: 'set_lang', lang: 'en' } };
  }
  if (/(bahasa indonesia|switch to indonesian|indonesian mode)/i.test(lower)) {
    return { handled: true, reply: 'Bahasa seluruh menu dan suara dialihkan ke Bahasa Indonesia.', action: { type: 'set_lang', lang: 'id' } };
  }

  // 3. Theme switching
  if (/(mode terang|light mode|tema terang)/i.test(lower)) {
    return { handled: true, reply: isId ? 'Tema terang diaktifkan.' : 'Light theme enabled.', action: { type: 'set_theme', theme: 'light' } };
  }
  if (/(mode gelap|dark mode|tema gelap)/i.test(lower)) {
    return { handled: true, reply: isId ? 'Tema gelap diaktifkan.' : 'Dark theme enabled.', action: { type: 'set_theme', theme: 'dark' } };
  }

  // 4. Timer command
  const timerMatch = lower.match(/(?:set|buat|pasang)?\s*timer\s*(\d+)\s*(detik|menit|jam|sec|second|seconds|min|minute|minutes|hour|hours|s|m|h)?/i);
  if (timerMatch) {
    const qty = parseInt(timerMatch[1], 10);
    const unit = (timerMatch[2] || 'menit').toLowerCase();
    let mult = 60;
    let unitLabel = isId ? 'menit' : 'min';
    if (unit.startsWith('d') || unit === 's' || unit.startsWith('sec')) {
      mult = 1;
      unitLabel = isId ? 'detik' : 'sec';
    } else if (unit.startsWith('j') || unit === 'h' || unit.startsWith('hour')) {
      mult = 3600;
      unitLabel = isId ? 'jam' : 'hr';
    }
    const seconds = Math.max(1, qty * mult);
    return {
      handled: true,
      reply: isId ? `Timer ${qty} ${unitLabel} telah diaktifkan.` : `Timer set for ${qty} ${unitLabel}.`,
      action: { type: 'create_timer', seconds, label: `${qty} ${unitLabel}` },
    };
  }

  // 5. Note creation
  const noteMatch = text.match(/^(?:buat catatan|catat|simpan catatan|create note|add note|note)\s*[:\-]?\s*(.+)$/i);
  if (noteMatch) {
    const content = noteMatch[1].trim();
    const title = content.slice(0, 36) + (content.length > 36 ? '...' : '');
    return {
      handled: true,
      reply: isId ? `Catatan disimpan secara luring: "${content}".` : `Note saved offline: "${content}".`,
      action: { type: 'create_note', title, content },
    };
  }

  // 6. Smart home commands
  const lightOn = /(nyalakan|hidupkan|turn on|buka)\s+(lampu|lights?|ac|tv|kipas|fan|gorden|curtain)/i.exec(lower);
  if (lightOn) {
    const target = lightOn[2];
    return {
      handled: true,
      reply: isId ? `Mengaktifkan ${target} di Rumah Pintar.` : `Turning on ${target} in Smart Home.`,
      action: { type: 'toggle_smart', target, state: true },
    };
  }
  const lightOff = /(matikan|turn off|tutup|kunci)\s+(lampu|lights?|ac|tv|kipas|fan|pintu|lock|gorden|curtain)/i.exec(lower);
  if (lightOff) {
    const target = lightOff[2];
    return {
      handled: true,
      reply: isId ? `Menonaktifkan ${target} di Rumah Pintar.` : `Turning off ${target} in Smart Home.`,
      action: { type: 'toggle_smart', target, state: false },
    };
  }

  // 7. NATO phonetic & Morse inline responses
  const natoMatch = text.match(/^(?:nato|eja nato)\s+(.+)$/i);
  if (natoMatch) {
    const res = toNatoPhonetic(natoMatch[1]);
    return {
      handled: true,
      reply: `NATO: ${res}`,
      action: { type: 'open_module', module: 'naval' },
    };
  }
  const morseMatch = text.match(/^(?:morse|kode morse)\s+(.+)$/i);
  if (morseMatch) {
    const res = encodeMorse(morseMatch[1]);
    return {
      handled: true,
      reply: `Morse: ${res}`,
      action: { type: 'open_module', module: 'naval' },
    };
  }

  // 8. Arithmetic calculator
  const mathMatch = lower.match(/^(?:hitung|berapa|calculate|calc)?\s*([0-9+\-*/().,×÷^\s]+)=?\s*$/);
  if (mathMatch && /[+\-*/×÷^]/.test(mathMatch[1])) {
    const result = safeEvalArithmetic(mathMatch[1]);
    if (result !== null) {
      return {
        handled: true,
        reply: `${mathMatch[1].trim()} = ${result}`,
        action: { type: 'none' },
      };
    }
  }

  // 9. Quick module navigation
  const navRules: Array<{ re: RegExp; module: ModuleId; idReply: string; enReply: string }> = [
    { re: /(buka peta|peta|macet|traffic|rute|route|google earth|google maps|waze|navigasi)/i, module: 'maps', idReply: 'Membuka Peta, Rute & Pemantau Lalu Lintas.', enReply: 'Opening Maps, Routing & Traffic monitor.' },
    { re: /(taktis|angkatan laut|naval|militer|military|radar|kapal|knot|beaufort)/i, module: 'naval', idReply: 'Membuka Pusat Taktis Angkatan Laut.', enReply: 'Opening Naval & Tactical Operations.' },
    { re: /(smart home|rumah pintar|perangkat rumah)/i, module: 'smarthome', idReply: 'Membuka Kontrol Rumah Pintar.', enReply: 'Opening Smart Home Hub.' },
    { re: /(ukur|lidar|dimensi|kompas|gyro|giroskop|compass|measure|tinggi|lebar|panjang)/i, module: 'measure', idReply: 'Membuka Kamera Ukur, LiDAR, Kompas & Giroskop.', enReply: 'Opening AR Measure, LiDAR, Compass & Gyro.' },
    { re: /(dokumen|convert|konversi|word|excel|ppt|pdf|csv)/i, module: 'docs', idReply: 'Membuka Pemroses & Konverter Dokumen.', enReply: 'Opening Document Processor & Converter.' },
    { re: /(video|lagu|musik|audio|media|voice note|transkrip|rekam)/i, module: 'media', idReply: 'Membuka Studio Media & Transkrip Voice Note.', enReply: 'Opening Media Studio & Voice Note transcription.' },
    { re: /(senter|flash|sos|thermal|termal|malam|remote|ir|audit|keamanan|hack)/i, module: 'tools', idReply: 'Membuka Perangkat Lapangan (Flash, Remote, Termal & Audit Defensif).', enReply: 'Opening Field Tools (Flash, Remote, Thermal & Defensive Audit).' },
    { re: /(memori|catatan|timer|rutinitas|memory|notes)/i, module: 'memory', idReply: 'Membuka Memori, Catatan & Timer.', enReply: 'Opening Memory, Notes & Timers.' },
    { re: /(pengaturan|setting|install|pasang|bahasa)/i, module: 'settings', idReply: 'Membuka Pengaturan ID NAVY.', enReply: 'Opening ID NAVY Settings.' },
  ];

  for (const rule of navRules) {
    if (rule.re.test(lower) && lower.length < 48) {
      return {
        handled: true,
        reply: isId ? rule.idReply : rule.enReply,
        action: { type: 'open_module', module: rule.module },
      };
    }
  }

  // 10. Current time / date
  if (/^(jam berapa|what time|waktu sekarang|tanggal berapa|what date)/i.test(lower)) {
    const now = new Date();
    const formatted = now.toLocaleString(lang === 'id' ? 'id-ID' : lang === 'en' ? 'en-GB' : lang, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return {
      handled: true,
      reply: isId ? `Sekarang ${formatted}.` : `It is currently ${formatted}.`,
      action: { type: 'none' },
    };
  }

  // 11. Quick greeting
  if (/^(halo|hai|hello|hi|hey|selamat pagi|selamat siang|selamat malam|good morning|good evening)[!.?]*$/i.test(lower)) {
    const name = persona === 'friday' ? 'FRIDAY' : 'JARVIS';
    return {
      handled: true,
      reply: isId
        ? `${name} aktif dan siap menerima perintah Anda. Ada tugas apa hari ini?`
        : `${name} is online and ready for your orders. How can I assist?`,
      action: { type: 'none' },
    };
  }

  return { handled: false, reply: '', action: { type: 'none' } };
}
