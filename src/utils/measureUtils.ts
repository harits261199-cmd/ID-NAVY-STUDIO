export interface DimensionResult {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  volumeLiters: number;
  surfaceAreaCm2: number;
  diagonalCm: number;
}

/**
 * Computes physical span in centimeters from a normalized fraction of camera frame
 * using pinhole FoV projection at a known distance (from LiDAR/depth or manual input).
 */
export function spanFromFov(distanceMeters: number, fovDeg: number, frameFraction: number): number {
  const safeDist = Math.max(0.05, distanceMeters);
  const safeFov = Math.min(140, Math.max(10, fovDeg));
  const safeFrac = Math.min(1, Math.max(0, frameFraction));
  const halfRad = (safeFov * Math.PI) / 360;
  const fullSpanMeters = 2 * safeDist * Math.tan(halfRad);
  return Number((fullSpanMeters * safeFrac * 100).toFixed(1));
}

export function computeBoxDimensions(
  lengthCm: number,
  widthCm: number,
  heightCm: number
): DimensionResult {
  const l = Math.max(0, Number(lengthCm.toFixed(1)));
  const w = Math.max(0, Number(widthCm.toFixed(1)));
  const h = Math.max(0, Number(heightCm.toFixed(1)));
  const volumeLiters = Number(((l * w * h) / 1000).toFixed(2));
  const surfaceAreaCm2 = Number((2 * (l * w + w * h + l * h)).toFixed(1));
  const diagonalCm = Number(Math.sqrt(l * l + w * w + h * h).toFixed(1));

  return { lengthCm: l, widthCm: w, heightCm: h, volumeLiters, surfaceAreaCm2, diagonalCm };
}

export function calibratePixelScale(knownLengthCm: number, measuredPixels: number): number {
  if (measuredPixels <= 0 || knownLengthCm <= 0) return 0;
  return Number((knownLengthCm / measuredPixels).toFixed(4));
}

export function bearingToCardinal(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const norm = ((deg % 360) + 360) % 360;
  return dirs[Math.round(norm / 45) % 8];
}
