import React from 'react';
import { Mic, MicOff, Flashlight, Compass, Map, Settings, RotateCw } from 'lucide-react';
import { OrbCanvas } from './OrbCanvas';
import type { HardwareProfile, ModuleId, OrbState, Persona, ThemeMode } from '../types';

interface WatchHUDProps {
  persona: Persona;
  orbState: OrbState;
  theme: ThemeMode;
  hardware: HardwareProfile;
  isListening: boolean;
  onMicToggle: () => void;
  onTogglePersona: () => void;
  onOpenModule: (m: ModuleId) => void;
  onExitWatchMode: () => void;
  lastReply: string;
}

export const WatchHUD: React.FC<WatchHUDProps> = ({
  persona,
  orbState,
  theme,
  hardware,
  isListening,
  onMicToggle,
  onTogglePersona,
  onOpenModule,
  onExitWatchMode,
  lastReply,
}) => {
  return (
    <div className="h-full w-full hud-bg flex flex-col items-center justify-center p-4 gap-4">
      <div className="w-[270px] h-[270px] rounded-full border-2 border-[var(--line2)] bg-[#030b14] shadow-2xl flex flex-col items-center justify-between p-4 relative overflow-hidden">
        <div className="flex items-center justify-between w-full px-4 text-[10px] font-mono-tab text-[var(--muted)]">
          <span>ID NAVY</span>
          <button type="button" onClick={onTogglePersona} className="text-[var(--a1)] font-bold">
            {persona.toUpperCase()}
          </button>
        </div>

        <button
          type="button"
          onClick={onMicToggle}
          aria-label={isListening ? 'Stop listening' : 'Tap to speak'}
          className="relative w-28 h-28 rounded-full flex items-center justify-center cursor-pointer"
        >
          <OrbCanvas
            persona={persona}
            state={orbState}
            theme={theme}
            particleCount={Math.min(28, hardware.orbParticles)}
            targetFps={30}
            size={112}
          />
          <span className="absolute inset-0 flex items-center justify-center text-white drop-shadow">
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </span>
        </button>

        <div className="text-[10px] text-center text-[var(--text)] px-3 line-clamp-2 min-h-[28px]">
          {lastReply || 'Tap orb to command'}
        </div>

        <div className="flex items-center gap-3 pb-1">
          <button type="button" aria-label="Open Maps" onClick={() => onOpenModule('maps')} className="p-2 rounded-full bg-white/10 text-[var(--a1)]">
            <Map className="w-3.5 h-3.5" />
          </button>
          <button type="button" aria-label="Open Compass" onClick={() => onOpenModule('measure')} className="p-2 rounded-full bg-white/10 text-[var(--a1)]">
            <Compass className="w-3.5 h-3.5" />
          </button>
          <button type="button" aria-label="Open Flash" onClick={() => onOpenModule('tools')} className="p-2 rounded-full bg-white/10 text-amber-300">
            <Flashlight className="w-3.5 h-3.5" />
          </button>
          <button type="button" aria-label="Open Settings" onClick={() => onOpenModule('settings')} className="p-2 rounded-full bg-white/10 text-[var(--muted)]">
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onExitWatchMode}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line)] text-xs text-[var(--muted)] hover:text-[var(--text)]"
      >
        <RotateCw className="w-3.5 h-3.5" /> Auto Layout
      </button>
    </div>
  );
};
