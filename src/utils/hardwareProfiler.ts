import type { HardwareProfile } from '../types';

export function classifyDeviceClass(width: number, height: number, touch: boolean): HardwareProfile['deviceClass'] {
  const minDim = Math.min(width, height);
  const maxDim = Math.max(width, height);
  if (maxDim <= 320 || minDim <= 260) return 'watch';
  if (touch && minDim <= 540) return 'phone';
  if (touch && maxDim < 1366) return 'tablet';
  if (width < 1440) return 'laptop';
  return 'desktop';
}

export function selectAdaptiveQuality(
  deviceClass: HardwareProfile['deviceClass'],
  cores: number,
  ramGB: number | null,
  hasWebGPU: boolean,
  hasWebGL: boolean,
  batterySaver: boolean
): Pick<HardwareProfile, 'recommendedBackend' | 'orbParticles' | 'targetFps' | 'qualityTier'> {
  if (deviceClass === 'watch') {
    return { recommendedBackend: 'cpu', orbParticles: 24, targetFps: 30, qualityTier: 'watch' };
  }
  if (batterySaver || (ramGB !== null && ramGB <= 2) || cores <= 2) {
    return {
      recommendedBackend: hasWebGL ? 'webgl' : 'cpu',
      orbParticles: 40,
      targetFps: 30,
      qualityTier: 'eco',
    };
  }
  if (hasWebGPU && cores >= 8 && (ramGB === null || ramGB >= 8)) {
    return { recommendedBackend: 'webgpu', orbParticles: 110, targetFps: 60, qualityTier: 'ultra' };
  }
  if (hasWebGL && cores >= 4) {
    return { recommendedBackend: 'webgl', orbParticles: 76, targetFps: 60, qualityTier: 'balanced' };
  }
  return { recommendedBackend: 'wasm', orbParticles: 52, targetFps: 45, qualityTier: 'eco' };
}

export async function probeHardware(batterySaver = false): Promise<HardwareProfile> {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const h = typeof window !== 'undefined' ? window.innerHeight : 900;
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string }; getBattery?: () => Promise<{ level: number; charging: boolean }> }) : null;

  const cpuCores = nav?.hardwareConcurrency || 4;
  const ramGB = typeof nav?.deviceMemory === 'number' ? nav.deviceMemory : null;
  const touchCapable = typeof window !== 'undefined' && ('ontouchstart' in window || (nav?.maxTouchPoints ?? 0) > 0);
  const deviceClass = classifyDeviceClass(w, h, touchCapable);

  let hasWebGL = false;
  let gpuRenderer = 'CPU Software Renderer';
  if (typeof document !== 'undefined') {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) {
        hasWebGL = true;
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          gpuRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'WebGL GPU');
        } else {
          gpuRenderer = 'WebGL Compatible GPU';
        }
      }
    } catch {
      hasWebGL = false;
    }
  }

  let hasWebGPU = false;
  if (nav && 'gpu' in nav) {
    try {
      const gpuObj = (nav as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown> } }).gpu;
      if (gpuObj?.requestAdapter) {
        const adapter = await gpuObj.requestAdapter();
        hasWebGPU = Boolean(adapter);
      }
    } catch {
      hasWebGPU = false;
    }
  }

  let storageQuotaMB: number | null = null;
  let storageUsedMB: number | null = null;
  if (nav?.storage?.estimate) {
    try {
      const est = await nav.storage.estimate();
      if (est.quota) storageQuotaMB = Math.round(est.quota / (1024 * 1024));
      if (est.usage) storageUsedMB = Math.round(est.usage / (1024 * 1024));
    } catch {
      // ignore
    }
  }

  let batteryLevel: number | null = null;
  let batteryCharging: boolean | null = null;
  if (nav?.getBattery) {
    try {
      const bat = await nav.getBattery();
      batteryLevel = Math.round(bat.level * 100);
      batteryCharging = bat.charging;
    } catch {
      // ignore
    }
  }

  const networkType = nav?.connection?.effectiveType || (typeof navigator !== 'undefined' && navigator.onLine ? 'online' : 'offline');
  const hasCamera = Boolean(nav?.mediaDevices?.getUserMedia);
  const hasMic = Boolean(nav?.mediaDevices?.getUserMedia);
  const hasGyro = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  const hasGeolocation = Boolean(nav?.geolocation);
  const hasTorchSupport = hasCamera && touchCapable && (deviceClass === 'phone' || deviceClass === 'tablet');

  const quality = selectAdaptiveQuality(deviceClass, cpuCores, ramGB, hasWebGPU, hasWebGL, batterySaver);

  return {
    deviceClass,
    cpuCores,
    ramGB,
    gpuRenderer,
    hasWebGPU,
    hasWebGL,
    storageQuotaMB,
    storageUsedMB,
    batteryLevel,
    batteryCharging,
    networkType,
    screenWidth: w,
    screenHeight: h,
    dpr,
    touchCapable,
    hasCamera,
    hasMic,
    hasGyro,
    hasGeolocation,
    hasTorchSupport,
    ...quality,
  };
}
