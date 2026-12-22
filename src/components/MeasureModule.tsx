import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Compass, Ruler, RotateCcw } from 'lucide-react';
import { bearingToCardinal, computeBoxDimensions, spanFromFov } from '../utils/measureUtils';
import type { LangCode } from '../types';

interface MeasureModuleProps {
  lang: LangCode;
  fovDeg: number;
}

export const MeasureModule: React.FC<MeasureModuleProps> = ({ lang, fovDeg }) => {
  const isId = lang === 'id' || lang === 'ms';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');

  // Compass & Gyroscope
  const [heading, setHeading] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [roll, setRoll] = useState(0);
  const [gyroLive, setGyroLive] = useState(false);

  // AR / LiDAR L x W x H estimator
  const [distanceM, setDistanceM] = useState(1.8);
  const [lenFrac, setLenFrac] = useState(0.45);
  const [widFrac, setWidFrac] = useState(0.28);
  const [heiFrac, setHeiFrac] = useState(0.32);

  const lengthCm = spanFromFov(distanceM, fovDeg, lenFrac);
  const widthCm = spanFromFov(distanceM, fovDeg, widFrac);
  const heightCm = spanFromFov(distanceM, fovDeg, heiFrac);
  const result = computeBoxDimensions(lengthCm, widthCm, heightCm);

  useEffect(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.alpha !== null) {
        setHeading(Math.round((360 - e.alpha) % 360));
        setGyroLive(true);
      }
      if (e.beta !== null) setPitch(Math.round(e.beta));
      if (e.gamma !== null) setRoll(Math.round(e.gamma));
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => {
      window.removeEventListener('deviceorientation', onOrient);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleCamera = async () => {
    setCamError('');
    if (camActive) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCamActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
    } catch {
      setCamError(isId ? 'Kamera tidak tersedia atau izin ditolak — gunakan slider jarak & reticle simulasi.' : 'Camera unavailable or denied — using calibrated reticle simulator.');
    }
  };

  const requestGyro = async () => {
    const devOri = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof devOri.requestPermission === 'function') {
      try {
        await devOri.requestPermission();
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Camera / Reticle Viewport */}
      <div className="relative rounded-xl overflow-hidden border border-[var(--line2)] bg-[#040e1a] h-[240px] sm:h-[290px] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${camActive ? 'opacity-100' : 'opacity-0 absolute'}`}
        />
        {!camActive && (
          <div className="hud-grid w-full h-full flex items-center justify-center text-xs text-[var(--muted)]">
            {isId ? 'Aktifkan kamera untuk membidik objek nyata atau ukur dengan grid LiDAR/FoV.' : 'Enable camera for live targeting or calibrate with the FoV/LiDAR grid.'}
          </div>
        )}

        {/* Measurement Box Overlay */}
        <div
          className="pointer-events-none absolute border-2 border-[var(--a1)]/85 rounded-sm transition-all"
          style={{
            width: `${Math.max(12, Math.min(86, lenFrac * 100))}%`,
            height: `${Math.max(14, Math.min(78, heiFrac * 100))}%`,
            boxShadow: '0 0 18px rgba(67,217,255,0.28)',
          }}
        >
          <span className="absolute -top-6 left-0 font-mono-tab text-[11px] text-[var(--a1)] bg-black/70 px-1.5 py-0.5 rounded">
            P: {lengthCm} cm
          </span>
          <span className="absolute top-1/2 -right-20 -translate-y-1/2 font-mono-tab text-[11px] text-amber-300 bg-black/70 px-1.5 py-0.5 rounded">
            T: {heightCm} cm
          </span>
        </div>

        {/* Crosshair */}
        <div className="pointer-events-none absolute w-5 h-5 border-t border-l border-[var(--a1)] opacity-70 -translate-x-2 -translate-y-2" />
        <div className="pointer-events-none absolute w-5 h-5 border-b border-r border-[var(--a1)] opacity-70 translate-x-2 translate-y-2" />

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleCamera}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/75 border border-[var(--line2)] text-xs font-medium text-white hover:border-[var(--a1)] transition"
          >
            {camActive ? <CameraOff className="w-3.5 h-3.5 text-rose-400" /> : <Camera className="w-3.5 h-3.5 text-[var(--a1)]" />}
            {camActive ? (isId ? 'Matikan Kamera' : 'Stop Camera') : (isId ? 'Buka Kamera AR' : 'Start AR Camera')}
          </button>
          <span className="font-mono-tab text-[11px] bg-black/75 px-2 py-1 rounded text-[var(--a1)]">
            FOV {fovDeg}° · {distanceM.toFixed(2)} m
          </span>
        </div>
      </div>
      {camError && <p className="text-xs text-amber-300">{camError}</p>}

      {/* L x W x H Sliders */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-semibold flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[var(--a1)]" />
            {isId ? 'Estimasi Panjang × Lebar × Tinggi (Kamera & LiDAR)' : 'Length × Width × Height Estimator (Camera & LiDAR)'}
          </h3>
          <button
            type="button"
            onClick={() => { setDistanceM(1.8); setLenFrac(0.45); setWidFrac(0.28); setHeiFrac(0.32); }}
            className="text-xs text-[var(--muted)] hover:text-[var(--text)] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="flex flex-col gap-1">
            <span>{isId ? 'Jarak ke objek (LiDAR / Depth)' : 'Distance to object (LiDAR / Depth)'}: <strong className="font-mono-tab text-[var(--a1)]">{distanceM.toFixed(2)} m</strong></span>
            <input type="range" min={0.2} max={10} step={0.05} value={distanceM} onChange={(e) => setDistanceM(Number(e.target.value))} className="accent-[#43d9ff]" />
          </label>
          <label className="flex flex-col gap-1">
            <span>{isId ? 'Panjang (L) pada frame' : 'Length (L) in frame'}: <strong className="font-mono-tab">{lengthCm} cm</strong></span>
            <input type="range" min={0.05} max={0.95} step={0.01} value={lenFrac} onChange={(e) => setLenFrac(Number(e.target.value))} className="accent-[#43d9ff]" />
          </label>
          <label className="flex flex-col gap-1">
            <span>{isId ? 'Lebar (W) pada frame' : 'Width (W) in frame'}: <strong className="font-mono-tab">{widthCm} cm</strong></span>
            <input type="range" min={0.05} max={0.95} step={0.01} value={widFrac} onChange={(e) => setWidFrac(Number(e.target.value))} className="accent-[#43d9ff]" />
          </label>
          <label className="flex flex-col gap-1">
            <span>{isId ? 'Tinggi (H) pada frame' : 'Height (H) in frame'}: <strong className="font-mono-tab">{heightCm} cm</strong></span>
            <input type="range" min={0.05} max={0.95} step={0.01} value={heiFrac} onChange={(e) => setHeiFrac(Number(e.target.value))} className="accent-[#43d9ff]" />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--line)] font-mono-tab text-xs">
          <div><span className="text-[var(--faint)] block">{isId ? 'Dimensi (P×L×T)' : 'L × W × H'}</span><strong className="text-[var(--a1)]">{result.lengthCm}×{result.widthCm}×{result.heightCm} cm</strong></div>
          <div><span className="text-[var(--faint)] block">Volume</span><strong className="text-emerald-400">{result.volumeLiters} L</strong></div>
          <div><span className="text-[var(--faint)] block">{isId ? 'Luas Permukaan' : 'Surface Area'}</span><strong>{result.surfaceAreaCm2} cm²</strong></div>
          <div><span className="text-[var(--faint)] block">Diagonal</span><strong>{result.diagonalCm} cm</strong></div>
        </div>
      </div>

      {/* Compass & Gyroscope */}
      <div className="rounded-xl glass-panel p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="flex items-center justify-center">
          <div className="relative w-40 h-40 rounded-full border-2 border-[var(--line2)] bg-[#030b14] flex items-center justify-center">
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-150"
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <span className="absolute top-2 text-xs font-mono-tab font-bold text-rose-400">N</span>
              <span className="absolute right-2.5 text-[11px] font-mono-tab text-[var(--muted)]">E</span>
              <span className="absolute bottom-2 text-[11px] font-mono-tab text-[var(--muted)]">S</span>
              <span className="absolute left-2.5 text-[11px] font-mono-tab text-[var(--muted)]">W</span>
              <div className="w-1 h-20 rounded-full bg-gradient-to-b from-rose-400 via-white to-[var(--a1)]" />
            </div>
            <div className="relative z-10 w-3 h-3 rounded-full bg-white border-2 border-[#030b14]" />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-semibold flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--a1)]" />
              {isId ? 'Kompas & Giroskop' : 'Compass & Gyroscope'}
            </h3>
            {!gyroLive && (
              <button
                type="button"
                onClick={requestGyro}
                className="text-[11px] px-2.5 py-1 rounded border border-[var(--line2)] text-[var(--a1)]"
              >
                {isId ? 'Aktifkan Sensor' : 'Enable Sensor'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono-tab text-xs">
            <div className="p-2 rounded-lg bg-black/20 border border-[var(--line)]">
              <span className="text-[var(--faint)] block">Azimuth</span>
              <strong className="text-[var(--a1)]">{heading}° {bearingToCardinal(heading)}</strong>
            </div>
            <div className="p-2 rounded-lg bg-black/20 border border-[var(--line)]">
              <span className="text-[var(--faint)] block">Pitch</span>
              <strong>{pitch}°</strong>
            </div>
            <div className="p-2 rounded-lg bg-black/20 border border-[var(--line)]">
              <span className="text-[var(--faint)] block">Roll</span>
              <strong>{roll}°</strong>
            </div>
          </div>
          {!gyroLive && (
            <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
              {isId ? 'Kalibrasi manual heading (jika perangkat tanpa kompas):' : 'Manual heading calibration (desktop):'}
              <input type="range" min={0} max={359} value={heading} onChange={(e) => setHeading(Number(e.target.value))} className="accent-[#43d9ff]" />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
