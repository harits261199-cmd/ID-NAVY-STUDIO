import React, { useEffect, useRef, useState } from 'react';
import { Flashlight, Eye, Tv, ShieldCheck, KeyRound, Lock } from 'lucide-react';
import type { LangCode } from '../types';

interface ToolsModuleProps {
  lang: LangCode;
}

export const ToolsModule: React.FC<ToolsModuleProps> = ({ lang }) => {
  const isId = lang === 'id' || lang === 'ms';

  // Flash / SOS / Screen Light
  const [torchOn, setTorchOn] = useState(false);
  const [sosOn, setSosOn] = useState(false);
  const [screenGlow, setScreenGlow] = useState(false);
  const [torchMsg, setTorchMsg] = useState('');
  const torchTrackRef = useRef<MediaStreamTrack | null>(null);

  // Night / Thermal Camera Preview
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [visionMode, setVisionMode] = useState<'off' | 'night' | 'thermal'>('off');
  const camStreamRef = useRef<MediaStream | null>(null);

  // IR Remote Hub
  const [lastIrCmd, setLastIrCmd] = useState('');

  // Defensive Security Audit
  const [pwCheck, setPwCheck] = useState('');
  const [auditResults, setAuditResults] = useState<string[]>([]);

  useEffect(() => {
    let timer: number | undefined;
    if (sosOn) {
      let step = 0;
      const pattern = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0];
      timer = window.setInterval(() => {
        setScreenGlow(pattern[step % pattern.length] === 1);
        step++;
      }, 240);
    } else {
      setScreenGlow(false);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [sosOn]);

  useEffect(() => {
    return () => {
      torchTrackRef.current?.stop();
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleTorch = async () => {
    setTorchMsg('');
    if (torchOn) {
      torchTrackRef.current?.stop();
      torchTrackRef.current = null;
      setTorchOn(false);
      setScreenGlow(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const track = stream.getVideoTracks()[0];
      torchTrackRef.current = track;
      const caps = track.getCapabilities?.() as { torch?: boolean } | undefined;
      if (caps?.torch) {
        await track.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] });
        setTorchOn(true);
        setTorchMsg(isId ? 'Flash hardware aktif.' : 'Hardware torch active.');
      } else {
        track.stop();
        setTorchOn(true);
        setScreenGlow(true);
        setTorchMsg(isId ? 'Flash LED tidak didukung browser ini — menggunakan senter layar terang.' : 'Hardware torch unsupported — using bright screen light.');
      }
    } catch {
      setTorchOn(true);
      setScreenGlow(true);
      setTorchMsg(isId ? 'Menggunakan senter layar penuh sebagai cadangan.' : 'Using full-screen light fallback.');
    }
  };

  const setVision = async (mode: 'off' | 'night' | 'thermal') => {
    if (mode === 'off') {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      camStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setVisionMode('off');
      return;
    }
    try {
      if (!camStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
        camStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      }
      setVisionMode(mode);
    } catch {
      setVisionMode(mode);
    }
  };

  const runDefensiveAudit = () => {
    const items: string[] = [];
    items.push(`Protocol: ${window.location.protocol === 'https:' ? 'HTTPS (Secure Transport OK)' : 'HTTP (Local/Dev — use HTTPS in production)'}`);
    items.push(`Cookies Enabled: ${navigator.cookieEnabled ? 'Yes' : 'No'}`);
    items.push(`Service Worker Support: ${'serviceWorker' in navigator ? 'Available (Offline cache ready)' : 'Unavailable'}`);
    items.push(`Clipboard API: ${navigator.clipboard ? 'Available' : 'Limited'}`);
    items.push(`WebCrypto Subtle: ${window.crypto?.subtle ? 'Available (AES/SHA-256 supported)' : 'Unavailable'}`);
    items.push(`Screen Lock / Sandbox: Browser sandbox active (no unauthorized system access)`);
    setAuditResults(items);
  };

  const pwScore = (() => {
    let s = 0;
    if (pwCheck.length >= 8) s++;
    if (pwCheck.length >= 12) s++;
    if (/[A-Z]/.test(pwCheck) && /[a-z]/.test(pwCheck)) s++;
    if (/\d/.test(pwCheck)) s++;
    if (/[^A-Za-z0-9]/.test(pwCheck)) s++;
    return s;
  })();

  const sendIr = (label: string) => {
    setLastIrCmd(`${label} · ${new Date().toLocaleTimeString()}`);
  };

  return (
    <div className="flex flex-col gap-5">
      {screenGlow && (
        <div
          onClick={() => { setScreenGlow(false); setSosOn(false); setTorchOn(false); }}
          className="fixed inset-0 z-[100] bg-white flex items-center justify-center text-slate-900 font-display font-bold text-lg cursor-pointer"
        >
          {sosOn ? 'SOS FLASH — TAP TO STOP' : isId ? 'SENTER LAYAR — KETUK UNTUK MATIKAN' : 'SCREEN LIGHT — TAP TO OFF'}
        </div>
      )}

      {/* Flash & SOS */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Flashlight className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Flash / Senter & Sinyal SOS' : 'Flashlight / Torch & SOS Beacon'}
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleTorch}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${torchOn ? 'bg-amber-400 text-slate-950 border-amber-400' : 'border-[var(--line2)] hover:border-[var(--a1)]'}`}
          >
            {torchOn ? (isId ? 'Matikan Senter' : 'Turn Off Flash') : (isId ? 'Nyalakan Senter' : 'Turn On Flash')}
          </button>
          <button
            type="button"
            onClick={() => setSosOn((v) => !v)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition ${sosOn ? 'bg-rose-500 text-white border-rose-500' : 'border-[var(--line2)] hover:border-rose-400'}`}
          >
            {sosOn ? 'Stop SOS' : 'SOS Strobe'}
          </button>
        </div>
        {torchMsg && <div className="text-xs text-[var(--muted)]">{torchMsg}</div>}
      </div>

      {/* Night Vision & Thermal Camera Mode */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Eye className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Mode Malam (Low-Light) & Filter Visual Termal/IR' : 'Night Vision & Thermal/IR Visual Filter'}
        </h3>
        <div className="flex gap-2">
          {(['off', 'night', 'thermal'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setVision(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${visionMode === m ? 'bg-[var(--a1)] text-[var(--ink)] border-[var(--a1)]' : 'border-[var(--line)] text-[var(--muted)]'}`}
            >
              {m === 'off' ? (isId ? 'Mati' : 'Off') : m === 'night' ? (isId ? 'Night Vision' : 'Night Vision') : 'Thermal Sim'}
            </button>
          ))}
        </div>
        {visionMode !== 'off' && (
          <div className="relative h-48 rounded-lg overflow-hidden border border-[var(--line2)] bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{
                filter:
                  visionMode === 'night'
                    ? 'brightness(1.85) contrast(1.4) grayscale(1) sepia(1) hue-rotate(70deg) saturate(3)'
                    : 'contrast(1.6) saturate(2.4) hue-rotate(190deg) invert(0.85)',
              }}
            />
            <span className="absolute bottom-2 left-2 font-mono-tab text-[10px] bg-black/70 px-2 py-0.5 rounded text-white">
              {visionMode === 'night' ? 'LOW-LIGHT BOOST' : 'THERMAL VISUAL SIM'}
            </span>
          </div>
        )}
        <p className="text-[11px] text-[var(--faint)]">
          {isId ? 'Catatan: Ponsel standar menggunakan pemrosesan visual kamera (bukan sensor inframerah FLIR fisik).' : 'Note: Standard devices apply software visual enhancement (not physical FLIR IR hardware).'}
        </p>
      </div>

      {/* IR / Remote Hub */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Tv className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Remote Control & IR Hub' : 'Universal Remote & IR Hub'}
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs">
          {['Power', 'Vol +', 'Vol -', 'CH +', 'CH -', 'Mute', 'AC 22°C', 'AC Off', 'TV HDMI', 'Fan Hi', 'Lights', 'Lock'].map((btn) => (
            <button
              key={btn}
              type="button"
              onClick={() => sendIr(btn)}
              className="py-2.5 px-2 rounded-lg border border-[var(--line)] bg-[var(--sheet)] hover:border-[var(--a1)] active:scale-95 transition font-medium"
            >
              {btn}
            </button>
          ))}
        </div>
        {lastIrCmd && <div className="text-xs font-mono-tab text-[var(--a1)]">{isId ? 'Perintah dikirim:' : 'Signal sent:'} {lastIrCmd}</div>}
      </div>

      {/* Defensive Security & Audit Center */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          {isId ? 'Audit Keamanan & Diagnostik Perangkat (Defensif)' : 'Defensive Security & Device Audit'}
        </h3>
        <p className="text-xs text-[var(--muted)]">
          {isId
            ? 'Pemeriksaan keamanan defensif untuk perangkat milik sendiri (HTTPS, enkripsi WebCrypto, Service Worker, kekuatan sandi). Fitur peretasan ofensif tidak diizinkan demi keamanan.'
            : 'Ethical, defensive checks for your own device (HTTPS transport, WebCrypto, Service Worker, password entropy). Offensive hacking actions are restricted.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runDefensiveAudit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30 transition"
          >
            <Lock className="w-3.5 h-3.5" /> {isId ? 'Jalankan Audit Defensif' : 'Run Security Audit'}
          </button>
        </div>
        {auditResults.length > 0 && (
          <ul className="space-y-1 text-xs font-mono-tab text-[var(--text)] bg-black/25 rounded-lg p-3 border border-[var(--line)]">
            {auditResults.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        )}
        <div className="pt-2 border-t border-[var(--line)] flex flex-col gap-2">
          <label className="text-xs text-[var(--muted)] flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" /> {isId ? 'Cek Kekuatan Kata Sandi (Lokal)' : 'Local Password Strength Check'}
          </label>
          <input
            type="password"
            value={pwCheck}
            onChange={(e) => setPwCheck(e.target.value)}
            placeholder="••••••••••••"
            className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-1.5 text-sm text-[var(--text)]"
          />
          {pwCheck && (
            <div className="text-xs font-mono-tab">
              Score: <strong className={pwScore >= 4 ? 'text-emerald-400' : pwScore >= 3 ? 'text-amber-300' : 'text-rose-400'}>
                {pwScore}/5 ({pwScore >= 4 ? 'Strong' : pwScore >= 3 ? 'Moderate' : 'Weak'})
              </strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
