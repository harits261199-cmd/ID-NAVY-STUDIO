import React from 'react';
import { Lightbulb, Thermometer, Lock, Tv, Wind, Camera, Blinds, Power } from 'lucide-react';
import type { LangCode, SmartDevice, SmartScene } from '../types';

interface SmartHomeModuleProps {
  lang: LangCode;
  devices: SmartDevice[];
  scenes: SmartScene[];
  onToggleDevice: (id: string) => void;
  onChangeValue: (id: string, value: number) => void;
  onApplyScene: (scene: SmartScene) => void;
  bridgeUrl: string;
}

const ICONS: Record<SmartDevice['type'], React.FC<{ className?: string }>> = {
  light: Lightbulb,
  ac: Thermometer,
  lock: Lock,
  tv: Tv,
  fan: Wind,
  camera: Camera,
  curtain: Blinds,
};

export const SmartHomeModule: React.FC<SmartHomeModuleProps> = ({
  lang,
  devices,
  scenes,
  onToggleDevice,
  onChangeValue,
  onApplyScene,
  bridgeUrl,
}) => {
  const isId = lang === 'id' || lang === 'ms';
  const rooms = Array.from(new Set(devices.map((d) => d.room)));
  const activeCount = devices.filter((d) => d.on).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="text-[var(--muted)]">
          {activeCount}/{devices.length} {isId ? 'perangkat aktif · kontrol suara tersedia' : 'devices active · voice control ready'}
        </div>
        <div className="font-mono-tab text-[var(--faint)]">
          Bridge: {bridgeUrl ? bridgeUrl : isId ? 'Kontrol Lokal (Demo Sinkron)' : 'Local Control Ready'}
        </div>
      </div>

      {/* Quick Scenes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            type="button"
            onClick={() => onApplyScene(scene)}
            className="text-left p-3 rounded-xl glass-panel hover:border-[var(--a1)] transition cursor-pointer"
          >
            <div className="text-xs font-display font-semibold text-[var(--a1)]">{scene.name}</div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5 line-clamp-2">{scene.description}</div>
          </button>
        ))}
      </div>

      {/* Devices grouped by room */}
      {rooms.map((room) => (
        <div key={room} className="flex flex-col gap-2">
          <h3 className="text-xs font-display font-semibold tracking-wider text-[var(--muted)] uppercase">{room}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {devices
              .filter((d) => d.room === room)
              .map((dev) => {
                const Icon = ICONS[dev.type];
                return (
                  <div
                    key={dev.id}
                    className={`rounded-xl p-3.5 border transition flex flex-col gap-3 ${
                      dev.on
                        ? 'bg-[var(--surface2)] border-[var(--a1)]/60'
                        : 'glass-panel opacity-85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${dev.on ? 'bg-[var(--a1)]/20 text-[var(--a1)]' : 'bg-white/5 text-[var(--faint)]'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-[var(--text)]">{dev.name}</div>
                          <div className="text-[11px] font-mono-tab text-[var(--muted)]">
                            {dev.on ? (isId ? 'Aktif' : 'On') : (isId ? 'Nonaktif' : 'Off')}
                            {typeof dev.value === 'number' && dev.unit ? ` · ${dev.value}${dev.unit}` : ''}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Toggle ${dev.name}`}
                        aria-pressed={dev.on}
                        onClick={() => onToggleDevice(dev.id)}
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center transition ${
                          dev.on
                            ? 'bg-[var(--a1)] text-[var(--ink)] border-[var(--a1)]'
                            : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--a1)]'
                        }`}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>

                    {typeof dev.value === 'number' && (
                      <input
                        type="range"
                        aria-label={`${dev.name} level`}
                        min={dev.type === 'ac' ? 16 : 0}
                        max={dev.type === 'ac' ? 30 : 100}
                        value={dev.value}
                        onChange={(e) => onChangeValue(dev.id, Number(e.target.value))}
                        className="w-full accent-[#43d9ff]"
                      />
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
};
