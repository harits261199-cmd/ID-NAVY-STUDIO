export type LangCode = 'id' | 'en' | 'ms' | 'ja' | 'zh' | 'ar' | 'es' | 'fr' | 'de' | 'ko';
export type Persona = 'jarvis' | 'friday';
export type ThemeMode = 'dark' | 'light';
export type NetMode = 'hybrid' | 'online' | 'offline';
export type VoiceEngine = 'hybrid' | 'neural' | 'system';
export type ComputeBackend = 'auto' | 'webgpu' | 'webgl' | 'wasm' | 'cpu';
export type LayoutMode = 'auto' | 'desktop' | 'mobile' | 'watch';

export type ModuleId =
  | 'maps'
  | 'naval'
  | 'smarthome'
  | 'measure'
  | 'docs'
  | 'media'
  | 'tools'
  | 'memory'
  | 'settings';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'offline' | 'error';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  persona: Persona;
  timestamp: number;
  source: 'local' | 'gemini' | 'system';
  complexity?: 'instant' | 'minimal' | 'low' | 'medium' | 'high';
  moduleLink?: ModuleId;
}

export interface MemoryItem {
  id: string;
  kind: 'note' | 'memory' | 'routine';
  title: string;
  content: string;
  group: string;
  pinned: boolean;
  createdAt: number;
}

export interface TimerItem {
  id: string;
  label: string;
  endAt: number;
  durationSec: number;
  done: boolean;
}

export interface SmartDevice {
  id: string;
  name: string;
  room: string;
  type: 'light' | 'ac' | 'lock' | 'tv' | 'curtain' | 'camera' | 'fan';
  on: boolean;
  value?: number; // brightness 0-100, temp 16-30, position 0-100
  unit?: string;
}

export interface SmartScene {
  id: string;
  name: string;
  description: string;
  actions: Record<string, { on: boolean; value?: number }>;
}

export interface HardwareProfile {
  deviceClass: 'watch' | 'phone' | 'tablet' | 'laptop' | 'desktop';
  cpuCores: number;
  ramGB: number | null;
  gpuRenderer: string;
  hasWebGPU: boolean;
  hasWebGL: boolean;
  storageQuotaMB: number | null;
  storageUsedMB: number | null;
  batteryLevel: number | null;
  batteryCharging: boolean | null;
  networkType: string;
  screenWidth: number;
  screenHeight: number;
  dpr: number;
  touchCapable: boolean;
  hasCamera: boolean;
  hasMic: boolean;
  hasGyro: boolean;
  hasGeolocation: boolean;
  hasTorchSupport: boolean;
  recommendedBackend: 'webgpu' | 'webgl' | 'wasm' | 'cpu';
  orbParticles: number;
  targetFps: number;
  qualityTier: 'ultra' | 'balanced' | 'eco' | 'watch';
}

export interface AppSettings {
  lang: LangCode;
  theme: ThemeMode;
  persona: Persona;
  netMode: NetMode;
  voiceEngine: VoiceEngine;
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  computeBackend: ComputeBackend;
  layoutMode: LayoutMode;
  wakeWord: string;
  continuousListen: boolean;
  fovHorizontalDeg: number;
  cameraHeightM: number;
  batterySaver: boolean;
  smartHomeBridgeUrl: string;
}
