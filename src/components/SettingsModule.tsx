import React, { useState } from 'react';
import {
  Globe,
  Volume2,
  Cpu,
  Smartphone,
  Database,
  Download,
  Search,
  Laptop,
  Watch,
  CheckCircle2,
  Trash2,
  Upload,
} from 'lucide-react';
import { LANGUAGES, getDict } from '../utils/i18n';
import type { AppSettings, HardwareProfile } from '../types';

interface SettingsModuleProps {
  settings: AppSettings;
  hardware: HardwareProfile;
  isOnline: boolean;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onTestVoice: () => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onClearData: () => void;
  pwa: { isInstallable: boolean; isInstalled: boolean; isIOS: boolean; install: () => Promise<boolean> };
}

type SettingsTab = 'general' | 'voice' | 'brain' | 'hardware' | 'data' | 'install';

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  settings,
  hardware,
  isOnline,
  onUpdate,
  onTestVoice,
  onExportBackup,
  onImportBackup,
  onClearData,
  pwa,
}) => {
  const dict = getDict(settings.lang);
  const isId = settings.lang === 'id' || settings.lang === 'ms';
  const [tab, setTab] = useState<SettingsTab>('general');
  const [search, setSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.FC<{ className?: string }>; keywords: string }> = [
    { id: 'general', label: dict.settingsTabs.general, icon: Globe, keywords: 'bahasa language theme dark light layout watch pc phone' },
    { id: 'voice', label: dict.settingsTabs.voice, icon: Volume2, keywords: 'jarvis friday voice suara pitch rate mic tts neural' },
    { id: 'brain', label: dict.settingsTabs.brain, icon: Cpu, keywords: 'ai cpu gpu webgpu webgl wasm online offline hybrid performance lag' },
    { id: 'hardware', label: dict.settingsTabs.hardware, icon: Smartphone, keywords: 'camera kamera lidar fov battery sensor gyro compass ram storage' },
    { id: 'data', label: dict.settingsTabs.data, icon: Database, keywords: 'backup export import reset smart home bridge clear data' },
    { id: 'install', label: dict.settingsTabs.install, icon: Download, keywords: 'install pasang pwa github windows mac android iphone smartwatch' },
  ];

  const q = search.trim().toLowerCase();
  const visibleTabs = q
    ? tabs.filter((t) => `${t.label} ${t.keywords}`.toLowerCase().includes(q))
    : tabs;

  const activeTab = visibleTabs.some((t) => t.id === tab) ? tab : visibleTabs[0]?.id || 'general';

  return (
    <div className="flex flex-col gap-4">
      {/* Search settings */}
      <div className="relative">
        <Search className="w-4 h-4 text-[var(--faint)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={dict.settingsSearch}
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--sheet)] pl-9 pr-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--a1)]"
        />
      </div>

      {/* Sub-setting tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-black/25 border border-[var(--line)]">
        {visibleTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                active ? 'bg-[var(--a1)] text-[var(--ink)] font-semibold' : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: General & Language */}
      {activeTab === 'general' && (
        <div className="rounded-xl glass-panel p-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[var(--muted)] font-medium">{dict.langLabel}</span>
            <select
              value={settings.lang}
              onChange={(e) => onUpdate({ lang: e.target.value as AppSettings['lang'] })}
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm text-[var(--text)]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native} ({l.label})
                </option>
              ))}
            </select>
            <span className="text-[11px] text-[var(--faint)]">
              {isId ? 'Mengubah seluruh menu, perintah, tombol, dan suara JARVIS/FRIDAY secara menyeluruh.' : 'Updates all menus, commands, responses, and JARVIS/FRIDAY speech language globally.'}
            </span>
          </label>

          <div className="flex flex-col gap-1.5 text-xs">
            <span className="text-[var(--muted)] font-medium">{isId ? 'Tema Tampilan' : 'Display Theme'}</span>
            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as const).map((tm) => (
                <button
                  key={tm}
                  type="button"
                  onClick={() => onUpdate({ theme: tm })}
                  className={`py-2 px-3 rounded-lg border text-xs font-semibold transition ${
                    settings.theme === tm ? 'bg-[var(--a1)] text-[var(--ink)] border-[var(--a1)]' : 'border-[var(--line)] text-[var(--muted)]'
                  }`}
                >
                  {tm === 'dark' ? dict.themeDark : dict.themeLight}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="text-[var(--muted)] font-medium">{dict.layoutLabel}</span>
            <select
              value={settings.layoutMode}
              onChange={(e) => onUpdate({ layoutMode: e.target.value as AppSettings['layoutMode'] })}
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm text-[var(--text)]"
            >
              <option value="auto">{isId ? 'Otomatis sesuai perangkat' : 'Auto-detect device'} ({hardware.deviceClass})</option>
              <option value="desktop">PC / Laptop</option>
              <option value="mobile">Phone / Tablet</option>
              <option value="watch">Smartwatch</option>
            </select>
          </label>
        </div>
      )}

      {/* TAB 2: Voice & Persona */}
      {activeTab === 'voice' && (
        <div className="rounded-xl glass-panel p-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(['jarvis', 'friday'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onUpdate({ persona: p })}
                className={`py-2.5 px-3 rounded-lg border text-xs font-display font-bold tracking-wider transition ${
                  settings.persona === p
                    ? 'bg-[var(--a1)] text-[var(--ink)] border-[var(--a1)]'
                    : 'border-[var(--line)] text-[var(--muted)]'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="text-[var(--muted)]">{dict.voiceEngineLabel}</span>
            <select
              value={settings.voiceEngine}
              onChange={(e) => onUpdate({ voiceEngine: e.target.value as AppSettings['voiceEngine'] })}
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm"
            >
              <option value="hybrid">{isId ? 'Hibrida (Neural saat daring + Sistem saat luring)' : 'Hybrid (Neural online + System offline)'}</option>
              <option value="neural">{isId ? 'Neural Akurat (JARVIS / FRIDAY HQ)' : 'Neural HQ (JARVIS / FRIDAY)'}</option>
              <option value="system">{isId ? 'Suara Sistem Perangkat (Luring Cepat)' : 'Device System Voice (Fast Offline)'}</option>
            </select>
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>{dict.autoSpeakLabel}</span>
            <input
              type="checkbox"
              checked={settings.autoSpeak}
              onChange={(e) => onUpdate({ autoSpeak: e.target.checked })}
              className="w-4 h-4 accent-[#43d9ff]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span>{dict.speechRateLabel}: <strong className="font-mono-tab text-[var(--a1)]">{settings.speechRate.toFixed(2)}×</strong></span>
            <input type="range" min={0.75} max={1.35} step={0.05} value={settings.speechRate} onChange={(e) => onUpdate({ speechRate: Number(e.target.value) })} className="accent-[#43d9ff]" />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span>{dict.speechPitchLabel}: <strong className="font-mono-tab text-[var(--a1)]">{settings.speechPitch.toFixed(2)}</strong></span>
            <input type="range" min={0.75} max={1.25} step={0.05} value={settings.speechPitch} onChange={(e) => onUpdate({ speechPitch: Number(e.target.value) })} className="accent-[#43d9ff]" />
          </label>

          <button
            type="button"
            onClick={onTestVoice}
            className="inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition"
          >
            <Volume2 className="w-4 h-4" />
            {dict.testVoice} ({settings.persona.toUpperCase()})
          </button>
        </div>
      )}

      {/* TAB 3: AI Brain & Performance */}
      {activeTab === 'brain' && (
        <div className="rounded-xl glass-panel p-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="text-[var(--muted)]">{dict.netModeLabel}</span>
            <select
              value={settings.netMode}
              onChange={(e) => onUpdate({ netMode: e.target.value as AppSettings['netMode'] })}
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm"
            >
              <option value="hybrid">{isId ? 'Hibrida Otomatis (Luring ↔ Daring mulus)' : 'Auto Hybrid (Seamless Offline ↔ Online)'}</option>
              <option value="online">{isId ? 'Prioritas Daring (Penalaran penuh)' : 'Online Priority'}</option>
              <option value="offline">{isId ? 'Paksa Luring (Hemat kuota & privat)' : 'Offline Only (Zero network)'}</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="text-[var(--muted)]">{dict.computeLabel}</span>
            <select
              value={settings.computeBackend}
              onChange={(e) => onUpdate({ computeBackend: e.target.value as AppSettings['computeBackend'] })}
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm"
            >
              <option value="auto">{isId ? `Otomatis — Rekomendasi (${hardware.recommendedBackend.toUpperCase()})` : `Auto — Recommended (${hardware.recommendedBackend.toUpperCase()})`}</option>
              <option value="webgpu">WebGPU (Modern GPU)</option>
              <option value="webgl">WebGL / OpenGL ES</option>
              <option value="wasm">WebAssembly SIMD (Universal CPU)</option>
              <option value="cpu">Universal CPU Fallback (Zero Lag)</option>
            </select>
            <span className="text-[11px] text-[var(--faint)]">
              {isId ? 'Semua jenis GPU & CPU didukung otomatis. Kedalaman analisis perintah (ringan hingga berat) juga ditentukan otomatis tanpa perlu memilih tingkatan.' : 'Compatible across all GPUs & CPUs. Command complexity is auto-classified automatically with no manual difficulty picker.'}
            </span>
          </label>

          <label className="flex items-center justify-between text-xs cursor-pointer">
            <span>{dict.batterySaverLabel}</span>
            <input
              type="checkbox"
              checked={settings.batterySaver}
              onChange={(e) => onUpdate({ batterySaver: e.target.checked })}
              className="w-4 h-4 accent-[#43d9ff]"
            />
          </label>

          <div className="p-3 rounded-lg bg-black/25 border border-[var(--line)] text-xs font-mono-tab space-y-1">
            <div>Status: <strong className={isOnline ? 'text-emerald-400' : 'text-amber-300'}>{isOnline ? 'ONLINE' : 'OFFLINE'}</strong></div>
            <div>Quality Tier: <strong className="text-[var(--a1)]">{hardware.qualityTier.toUpperCase()}</strong> ({hardware.targetFps} FPS · {hardware.orbParticles} particles)</div>
            <div>GPU: <span className="text-[var(--muted)]">{hardware.gpuRenderer}</span></div>
          </div>
        </div>
      )}

      {/* TAB 4: Hardware & Sensors */}
      {activeTab === 'hardware' && (
        <div className="rounded-xl glass-panel p-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono-tab">
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Unit</span><strong>{hardware.deviceClass.toUpperCase()}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">CPU</span><strong>{hardware.cpuCores} cores</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">RAM</span><strong>{hardware.ramGB ? `${hardware.ramGB} GB` : 'Auto'}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Storage</span><strong>{hardware.storageQuotaMB ? `${Math.round(hardware.storageQuotaMB / 1024)} GB` : 'Available'}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Battery</span><strong>{hardware.batteryLevel !== null ? `${hardware.batteryLevel}%` : 'AC/N/A'}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Network</span><strong>{hardware.networkType.toUpperCase()}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Camera/Mic</span><strong>{hardware.hasCamera ? 'Ready' : 'None'}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Gyro/GPS</span><strong>{hardware.hasGyro ? 'Gyro ' : ''}{hardware.hasGeolocation ? 'GPS' : 'N/A'}</strong></div>
            <div className="p-2.5 rounded-lg bg-black/25 border border-[var(--line)]"><span className="text-[var(--faint)] block">Screen</span><strong>{hardware.screenWidth}×{hardware.screenHeight}</strong></div>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span>{dict.fovLabel}: <strong className="font-mono-tab text-[var(--a1)]">{settings.fovHorizontalDeg}°</strong></span>
            <input type="range" min={40} max={90} value={settings.fovHorizontalDeg} onChange={(e) => onUpdate({ fovHorizontalDeg: Number(e.target.value) })} className="accent-[#43d9ff]" />
          </label>
        </div>
      )}

      {/* TAB 5: Connectivity & Data */}
      {activeTab === 'data' && (
        <div className="rounded-xl glass-panel p-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-xs">
            <span className="text-[var(--muted)]">{isId ? 'Alamat Bridge Smart Home (opsional, mis. Home Assistant)' : 'Smart Home Bridge URL (optional, e.g. Home Assistant)'}</span>
            <input
              type="url"
              value={settings.smartHomeBridgeUrl}
              onChange={(e) => onUpdate({ smartHomeBridgeUrl: e.target.value })}
              placeholder="http://homeassistant.local:8123"
              className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-xs font-mono-tab"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onExportBackup} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium hover:border-[var(--a1)] transition">
              <Download className="w-3.5 h-3.5 text-[var(--a1)]" /> {dict.exportBackup}
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium cursor-pointer hover:border-[var(--a1)] transition">
              <Upload className="w-3.5 h-3.5 text-emerald-400" /> {dict.importBackup}
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onImportBackup(f);
                }}
              />
            </label>
          </div>

          <div className="pt-3 border-t border-[var(--line)]">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-400/40 text-rose-300 text-xs font-medium hover:bg-rose-500/15 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> {dict.clearData}
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-rose-300">{dict.confirmClear}</span>
                <button
                  type="button"
                  onClick={() => { onClearData(); setConfirmReset(false); }}
                  className="px-3 py-1.5 rounded bg-rose-500 text-white font-semibold"
                >
                  {dict.delete}
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="px-3 py-1.5 rounded border border-[var(--line)]">
                  {dict.close}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: Install App (PWA) & All Devices Guide */}
      {activeTab === 'install' && (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-display font-semibold text-[var(--a1)]">{isId ? 'Pasang ID NAVY sebagai Aplikasi' : 'Install ID NAVY as Native App'}</div>
              <div className="text-xs text-[var(--muted)]">{isId ? 'Mendukung mode layar penuh & cache luring otomatis.' : 'Full-screen standalone mode with automatic offline cache.'}</div>
            </div>
            {pwa.isInstalled ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> {dict.installedBadge}
              </span>
            ) : pwa.isInstallable ? (
              <button
                type="button"
                onClick={() => void pwa.install()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition"
              >
                <Download className="w-4 h-4" /> {dict.installNow}
              </button>
            ) : (
              <span className="text-xs text-[var(--muted)]">{isId ? 'Ikuti panduan perangkat di bawah' : 'Follow your device guide below'}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl glass-panel p-3.5 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[var(--a1)]"><Laptop className="w-4 h-4" /> PC / Windows / Laptop (Chrome, Edge)</div>
              <p className="text-[var(--muted)]">
                {isId ? '1. Buka ID NAVY di Chrome atau Edge. 2. Klik ikon Pasang (Install) di ujung kanan address bar. 3. Klik Install untuk ikon desktop & berjalan luring.' : '1. Open ID NAVY in Chrome/Edge. 2. Click the Install icon in the address bar. 3. Confirm to launch standalone and offline.'}
              </p>
            </div>
            <div className="rounded-xl glass-panel p-3.5 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[var(--a1)]"><Smartphone className="w-4 h-4" /> Android (Chrome)</div>
              <p className="text-[var(--muted)]">
                {isId ? '1. Ketuk menu ⋮ (kanan atas). 2. Pilih "Tambahkan ke layar utama" atau "Instal aplikasi". 3. Aplikasi langsung muncul di menu HP.' : '1. Tap the ⋮ menu. 2. Select "Install app" or "Add to Home screen". 3. Launch full screen from your app drawer.'}
              </p>
            </div>
            <div className="rounded-xl glass-panel p-3.5 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[var(--a1)]"><Smartphone className="w-4 h-4" /> iPhone / iPad (Safari)</div>
              <p className="text-[var(--muted)]">
                {isId ? '1. Buka di Safari. 2. Ketuk tombol Bagikan (kotak dengan panah ke atas). 3. Gulir lalu pilih "Tambah ke Layar Utama" (Add to Home Screen).' : '1. Open in Safari. 2. Tap Share (square with arrow). 3. Scroll and tap "Add to Home Screen".'}
              </p>
            </div>
            <div className="rounded-xl glass-panel p-3.5 space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[var(--a1)]"><Watch className="w-4 h-4" /> Smartwatch (Wear OS / watchOS)</div>
              <p className="text-[var(--muted)]">
                {isId ? 'Buka URL ID NAVY lewat browser jam (Samsung Internet / Wear Browser) lalu pilih "Add bookmark / Home". Antarmuka otomatis beralih ke mode Smartwatch ringkas.' : 'Open ID NAVY URL in your watch browser and pin to home. The HUD automatically adapts to the compact circular watch interface.'}
              </p>
            </div>
          </div>

          <div className="rounded-xl glass-panel p-3.5 text-xs space-y-1.5">
            <div className="font-semibold text-[var(--a1)]">{isId ? 'Deploy ke GitHub & Hosting Sendiri' : 'Save & Deploy via GitHub'}</div>
            <p className="text-[var(--muted)]">
              {isId
                ? 'Gunakan tombol GitHub di ruang chat untuk mengekspor/menyinkronkan seluruh kode ID NAVY ini ke repositori GitHub Anda, lalu jalankan "npm install && npm run build" (atau aktifkan GitHub Pages / Vercel / Cloud Run).'
                : 'Use the GitHub button in chat to sync this full ID NAVY codebase directly to your GitHub repository, then build with "npm install && npm run build".'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
