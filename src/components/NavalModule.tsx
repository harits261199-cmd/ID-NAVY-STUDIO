import React, { useState } from 'react';
import { Anchor, Radio, Compass } from 'lucide-react';
import { BEAUFORT_SCALE, calculateNavalLeg, decodeMorse, encodeMorse, formatDMS, toNatoPhonetic } from '../utils/navalUtils';
import type { LangCode } from '../types';

interface NavalModuleProps {
  lang: LangCode;
}

const CONTACTS = [
  { id: 'V-01', callsign: 'KRI-PATROL-01', bearing: 42, rangeNm: 8.4, knots: 18, type: 'Friendly' },
  { id: 'V-02', callsign: 'CARGO-SEMAR', bearing: 128, rangeNm: 14.2, knots: 12, type: 'Merchant' },
  { id: 'V-03', callsign: 'UNKNOWN-ECHO', bearing: 285, rangeNm: 19.6, knots: 24, type: 'Track' },
];

export const NavalModule: React.FC<NavalModuleProps> = ({ lang }) => {
  const isId = lang === 'id' || lang === 'ms';
  const [textInput, setTextInput] = useState('ID NAVY SIAGA');
  const [morseInput, setMorseInput] = useState('... --- ...');
  const [lat1, setLat1] = useState(-6.1045);
  const [lon1, setLon1] = useState(106.8805);
  const [lat2, setLat2] = useState(-5.1155);
  const [lon2, setLon2] = useState(119.4061);
  const [knots, setKnots] = useState(22);

  const leg = calculateNavalLeg(lat1, lon1, lat2, lon2, knots);

  return (
    <div className="flex flex-col gap-5">
      {/* Radar + Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="relative mx-auto w-56 h-56 rounded-full border border-[var(--line2)] bg-[#030b14] overflow-hidden flex items-center justify-center">
          <div className="absolute inset-4 rounded-full border border-[var(--line)]" />
          <div className="absolute inset-10 rounded-full border border-[var(--line)]" />
          <div className="absolute inset-16 rounded-full border border-[var(--line)]" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-[var(--line)]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" />
          <div
            className="absolute inset-0 animate-radar origin-center"
            style={{
              background: 'conic-gradient(from 0deg, rgba(67,217,255,0.34), rgba(67,217,255,0.0) 65deg)',
            }}
          />
          {CONTACTS.map((c) => {
            const rad = ((c.bearing - 90) * Math.PI) / 180;
            const distPx = Math.min(88, (c.rangeNm / 24) * 90);
            const x = Math.cos(rad) * distPx;
            const y = Math.sin(rad) * distPx;
            const col = c.type === 'Friendly' ? '#3ee6a0' : c.type === 'Track' ? '#ffb347' : '#43d9ff';
            return (
              <div
                key={c.id}
                title={`${c.callsign} · ${c.bearing}° · ${c.rangeNm} NM`}
                className="absolute w-2.5 h-2.5 rounded-full"
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                  backgroundColor: col,
                  boxShadow: `0 0 8px ${col}`,
                }}
              />
            );
          })}
          <span className="relative z-10 w-2 h-2 rounded-full bg-white" />
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-display font-semibold tracking-wide flex items-center gap-2 text-[var(--a1)]">
            <Compass className="w-4 h-4" />
            {isId ? 'Daftar Kontak Permukaan (Simulasi Taktis)' : 'Surface Track Board (Tactical Plot)'}
          </h3>
          <div className="divide-y divide-[var(--line)] rounded-xl glass-panel px-3.5">
            {CONTACTS.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono-tab font-semibold text-[var(--text)]">{c.callsign}</div>
                  <div className="text-[var(--muted)]">{c.type}</div>
                </div>
                <div className="text-right font-mono-tab">
                  <div className="text-[var(--a1)]">{String(c.bearing).padStart(3, '0')}° · {c.rangeNm} NM</div>
                  <div className="text-[var(--faint)]">{c.knots} kt</div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11px] font-mono-tab text-[var(--faint)]">
            POS: {formatDMS(lat1, true)} / {formatDMS(lon1, false)}
          </div>
        </div>
      </div>

      {/* Naval Leg Calculator */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Anchor className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Kalkulator Pelayaran & ETA (Koordinat DMS)' : 'Naval Leg & ETA Calculator'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
            Lat 1
            <input type="number" step="0.01" value={lat1} onChange={(e) => setLat1(Number(e.target.value))} className="rounded-md border border-[var(--line)] bg-[var(--sheet)] px-2 py-1.5 font-mono-tab text-xs text-[var(--text)]" />
          </label>
          <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
            Lon 1
            <input type="number" step="0.01" value={lon1} onChange={(e) => setLon1(Number(e.target.value))} className="rounded-md border border-[var(--line)] bg-[var(--sheet)] px-2 py-1.5 font-mono-tab text-xs text-[var(--text)]" />
          </label>
          <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
            Lat 2
            <input type="number" step="0.01" value={lat2} onChange={(e) => setLat2(Number(e.target.value))} className="rounded-md border border-[var(--line)] bg-[var(--sheet)] px-2 py-1.5 font-mono-tab text-xs text-[var(--text)]" />
          </label>
          <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
            Lon 2
            <input type="number" step="0.01" value={lon2} onChange={(e) => setLon2(Number(e.target.value))} className="rounded-md border border-[var(--line)] bg-[var(--sheet)] px-2 py-1.5 font-mono-tab text-xs text-[var(--text)]" />
          </label>
          <label className="text-[11px] text-[var(--muted)] flex flex-col gap-1">
            Knots
            <input type="number" min={1} max={60} value={knots} onChange={(e) => setKnots(Number(e.target.value))} className="rounded-md border border-[var(--line)] bg-[var(--sheet)] px-2 py-1.5 font-mono-tab text-xs text-[var(--text)]" />
          </label>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--line)] text-xs font-mono-tab">
          <div><span className="text-[var(--faint)] block">{isId ? 'Jarak' : 'Dist'}</span><strong className="text-[var(--a1)]">{leg.distanceNm} NM ({leg.distanceKm} km)</strong></div>
          <div><span className="text-[var(--faint)] block">{isId ? 'Haluan' : 'Course'}</span><strong>{leg.bearingDeg}° {leg.cardinal}</strong></div>
          <div><span className="text-[var(--faint)] block">ETA</span><strong className="text-emerald-400">{leg.etaFormatted}</strong></div>
          <div><span className="text-[var(--faint)] block">Target DMS</span><strong>{formatDMS(lat2, true)}</strong></div>
        </div>
      </div>

      {/* NATO Phonetic & Morse */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Radio className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Sandi Radio NATO & Morse' : 'NATO Phonetic & Morse Code'}
        </h3>
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={isId ? 'Ketik pesan untuk diubah ke NATO & Morse...' : 'Enter message for NATO & Morse...'}
          className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm text-[var(--text)]"
        />
        <div className="text-xs"><span className="text-[var(--faint)]">NATO: </span><span className="font-mono-tab text-[var(--a1)]">{toNatoPhonetic(textInput)}</span></div>
        <div className="text-xs"><span className="text-[var(--faint)]">Morse: </span><span className="font-mono-tab text-amber-300 tracking-widest">{encodeMorse(textInput)}</span></div>

        <div className="pt-2 border-t border-[var(--line)] flex flex-col sm:flex-row gap-2 sm:items-center">
          <input
            type="text"
            value={morseInput}
            onChange={(e) => setMorseInput(e.target.value)}
            placeholder="... --- ..."
            className="flex-1 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-1.5 font-mono-tab text-xs text-[var(--text)]"
          />
          <div className="text-xs font-mono-tab">{isId ? 'Terjemahan:' : 'Decoded:'} <strong className="text-emerald-400">{decodeMorse(morseInput)}</strong></div>
        </div>
      </div>

      {/* Beaufort scale */}
      <div className="rounded-xl glass-panel p-4">
        <h3 className="text-sm font-display font-semibold mb-2">{isId ? 'Referensi Skala Beaufort (Keadaan Laut)' : 'Beaufort Sea-State Reference'}</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono-tab">
            <thead className="text-[var(--faint)] border-b border-[var(--line)]">
              <tr>
                <th className="py-1.5 pr-3">Force</th>
                <th className="py-1.5 pr-3">{isId ? 'Angin' : 'Wind'}</th>
                <th className="py-1.5 pr-3">{isId ? 'Ombak' : 'Waves'}</th>
                <th className="py-1.5">{isId ? 'Kondisi' : 'State'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {BEAUFORT_SCALE.map((b) => (
                <tr key={b.force}>
                  <td className="py-1.5 pr-3 font-semibold text-[var(--a1)]">BF {b.force}</td>
                  <td className="py-1.5 pr-3">{b.windKnots}</td>
                  <td className="py-1.5 pr-3">{b.waveMeters}</td>
                  <td className="py-1.5 font-sans text-[var(--muted)]">{b.label} — {b.condition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
