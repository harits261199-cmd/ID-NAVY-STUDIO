const NATO_MAP: Record<string, string> = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray',
  Y: 'Yankee', Z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four',
  '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Niner',
};

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.',
  G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..',
  M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.',
  S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  ' ': '/',
};

const MORSE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).filter(([k]) => k !== ' ').map(([k, v]) => [v, k])
);

export function toNatoPhonetic(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => (ch === ' ' ? '—' : NATO_MAP[ch] || ch))
    .join(' ');
}

export function encodeMorse(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => MORSE_MAP[ch] || '')
    .filter(Boolean)
    .join(' ');
}

export function decodeMorse(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => MORSE_REVERSE[code] || '')
        .join('')
    )
    .join(' ');
}

export interface NavCalcResult {
  distanceKm: number;
  distanceNm: number;
  bearingDeg: number;
  cardinal: string;
  etaHours: number;
  etaFormatted: string;
}

const CARDINALS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

export function calculateNavalLeg(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  speedKnots: number
): NavCalcResult {
  const R = 6371; // km
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Number((R * c).toFixed(2));
  const distanceNm = Number((distanceKm / 1.852).toFixed(2));

  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  const bearingDeg = Number(((toDeg(Math.atan2(y, x)) + 360) % 360).toFixed(1));
  const cardinal = CARDINALS[Math.round(bearingDeg / 22.5) % 16];

  const safeKnots = Math.max(0.1, speedKnots);
  const etaHours = distanceNm / safeKnots;
  const hrs = Math.floor(etaHours);
  const mins = Math.round((etaHours - hrs) * 60);
  const etaFormatted = `${hrs}h ${String(mins).padStart(2, '0')}m`;

  return { distanceKm, distanceNm, bearingDeg, cardinal, etaHours, etaFormatted };
}

export function formatDMS(deg: number, isLat: boolean): string {
  const dir = isLat ? (deg >= 0 ? 'N' : 'S') : deg >= 0 ? 'E' : 'W';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const minFloat = (abs - d) * 60;
  const m = Math.floor(minFloat);
  const s = ((minFloat - m) * 60).toFixed(1);
  return `${d}°${String(m).padStart(2, '0')}'${s}"${dir}`;
}

export interface BeaufortInfo {
  force: number;
  label: string;
  windKnots: string;
  waveMeters: string;
  condition: string;
}

export const BEAUFORT_SCALE: BeaufortInfo[] = [
  { force: 0, label: 'Calm', windKnots: '< 1 kt', waveMeters: '0.0 m', condition: 'Mirror sea' },
  { force: 2, label: 'Light Breeze', windKnots: '4–6 kt', waveMeters: '0.2–0.3 m', condition: 'Small wavelets' },
  { force: 4, label: 'Moderate Breeze', windKnots: '11–16 kt', waveMeters: '1.0–1.5 m', condition: 'Frequent whitecaps' },
  { force: 6, label: 'Strong Breeze', windKnots: '22–27 kt', waveMeters: '3.0–4.0 m', condition: 'Large waves forming' },
  { force: 8, label: 'Gale', windKnots: '34–40 kt', waveMeters: '5.5–7.5 m', condition: 'High waves, spray' },
  { force: 10, label: 'Storm', windKnots: '48–55 kt', waveMeters: '9.0–12.5 m', condition: 'Very high rolling seas' },
  { force: 12, label: 'Hurricane Force', windKnots: '≥ 64 kt', waveMeters: '14+ m', condition: 'Severe sea state' },
];
