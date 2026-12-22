import React, { useEffect, useRef } from 'react';
import type { OrbState, Persona, ThemeMode } from '../types';

interface OrbCanvasProps {
  persona: Persona;
  state: OrbState;
  theme: ThemeMode;
  particleCount: number;
  targetFps: number;
  size?: number;
  audioLevel?: number;
}

export const OrbCanvas: React.FC<OrbCanvasProps> = ({
  persona,
  state,
  theme,
  particleCount,
  targetFps,
  size = 240,
  audioLevel = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ persona, state, theme, audioLevel, particleCount, targetFps });
  stateRef.current = { persona, state, theme, audioLevel, particleCount, targetFps };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastDraw = 0;
    let angle = 0;

    // Seed deterministic particles
    const maxParticles = 120;
    const particles = Array.from({ length: maxParticles }, (_, i) => {
      const seed = (i * 137.508) % 360;
      const rad = (seed * Math.PI) / 180;
      return {
        angle: rad,
        distRatio: 0.44 + ((i * 29) % 45) / 100,
        speed: (i % 2 === 0 ? 1 : -1) * (0.002 + ((i * 17) % 10) * 0.0005),
        radius: 0.9 + ((i * 7) % 14) / 10,
      };
    });

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const { persona: p, state: s, theme: t, audioLevel: lvl, particleCount: pCount, targetFps: fps } = stateRef.current;
      const minInterval = 1000 / Math.max(15, fps);
      if (now - lastDraw < minInterval) return;
      lastDraw = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || size;
      const h = canvas.clientHeight || size;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.42;

      const isLight = t === 'light';
      const isFriday = p === 'friday';
      const c1 = isLight
        ? isFriday ? '#07869e' : '#0580b0'
        : isFriday ? '#5ae8ff' : '#43d9ff';
      const c2 = isLight
        ? isFriday ? '#c26a00' : '#2f5fd0'
        : isFriday ? '#ffb347' : '#3d7bff';
      const c3 = isLight ? '#0a3a5c' : isFriday ? '#fff0c4' : '#b6f1ff';

      const speedMult =
        prefersReduced ? 0 :
        s === 'thinking' ? 2.4 :
        s === 'listening' ? 1.8 :
        s === 'speaking' ? 1.6 :
        s === 'offline' ? 0.4 : 1.0;

      angle += 0.012 * speedMult;
      const pulse = prefersReduced
        ? 0
        : Math.sin(now * (s === 'listening' || s === 'speaking' ? 0.008 : 0.0025)) *
            (s === 'listening' || s === 'speaking' ? 0.055 + lvl * 0.07 : 0.025);

      const r = baseR * (1 + pulse);

      // Ambient halo
      const halo = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r * 1.25);
      halo.addColorStop(0, isFriday ? 'rgba(255,179,71,0.22)' : 'rgba(67,217,255,0.26)');
      halo.addColorStop(0.55, isFriday ? 'rgba(90,232,255,0.12)' : 'rgba(61,123,255,0.12)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Outer calibrated ticks ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 0.35);
      const tickCount = w < 180 ? 24 : 48;
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2;
        const major = i % 6 === 0;
        const inner = r * (major ? 0.91 : 0.95);
        const outer = r * 1.02;
        ctx.strokeStyle = major ? c1 : isLight ? 'rgba(7,24,39,0.25)' : 'rgba(182,241,255,0.28)';
        ctx.lineWidth = major ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }
      ctx.restore();

      // Primary segmented arc ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-angle * 0.7);
      ctx.strokeStyle = c1;
      ctx.lineWidth = w < 180 ? 2.5 : 3.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const start = i * ((Math.PI * 2) / 3) + 0.16;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, start, start + 1.45);
        ctx.stroke();
      }
      ctx.restore();

      // Secondary counter-rotating ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 1.15);
      ctx.strokeStyle = c2;
      ctx.lineWidth = w < 180 ? 1.8 : 2.2;
      ctx.setLineDash([12, 8, 28, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.67, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Particle field scaled by hardware profile
      const activeCount = Math.min(maxParticles, Math.max(12, pCount));
      for (let i = 0; i < activeCount; i++) {
        const pt = particles[i];
        if (!prefersReduced) pt.angle += pt.speed * speedMult;
        const pr = r * pt.distRatio;
        const px = cx + Math.cos(pt.angle) * pr;
        const py = cy + Math.sin(pt.angle) * pr;
        ctx.fillStyle = i % 3 === 0 ? c2 : c1;
        ctx.globalAlpha = 0.5 + ((i * 13) % 45) / 100;
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Core reactor sphere
      const coreR = r * (s === 'speaking' ? 0.44 + pulse * 0.5 : 0.4);
      const coreGrad = ctx.createRadialGradient(
        cx - coreR * 0.25,
        cy - coreR * 0.25,
        coreR * 0.1,
        cx,
        cy,
        coreR
      );
      coreGrad.addColorStop(0, c3);
      coreGrad.addColorStop(0.45, c1);
      coreGrad.addColorStop(1, c2);
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Inner diamond naval glyph
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle * 0.45);
      ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(2,19,28,0.6)';
      ctx.lineWidth = 1.6;
      const d = coreR * 0.58;
      ctx.beginPath();
      ctx.moveTo(0, -d);
      ctx.lineTo(d * 0.58, 0);
      ctx.lineTo(0, d);
      ctx.lineTo(-d * 0.58, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Speaking/Listening waveform ring
      if (s === 'listening' || s === 'speaking' || s === 'thinking') {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.strokeStyle = c3;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        const wavePts = 48;
        for (let i = 0; i <= wavePts; i++) {
          const a = (i / wavePts) * Math.PI * 2;
          const amp = s === 'thinking' ? 3 : 6 + lvl * 12;
          const wr = r * 0.53 + Math.sin(a * 6 + now * 0.01) * amp;
          const x = Math.cos(a) * wr;
          const y = Math.sin(a) * wr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="idnavy-orb"
      aria-label={`ID NAVY ${persona.toUpperCase()} status orb`}
      className="block w-full h-full"
    />
  );
};
