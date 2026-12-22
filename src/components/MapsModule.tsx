import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Navigation, Layers, AlertTriangle, Crosshair, Route as RouteIcon, WifiOff } from 'lucide-react';
import { calculateNavalLeg } from '../utils/navalUtils';
import type { LangCode } from '../types';

interface MapsModuleProps {
  lang: LangCode;
  isOnline: boolean;
}

type MapLayerId = 'street' | 'satellite' | 'tactical' | 'nautical';

interface TrafficReport {
  id: string;
  label: string;
  severity: 'heavy' | 'moderate' | 'hazard';
  lat: number;
  lon: number;
  note: string;
}

const PRESET_PORTS = [
  { name: 'Jakarta (Tanjung Priok)', lat: -6.1045, lon: 106.8805 },
  { name: 'Surabaya (Tanjung Perak)', lat: -7.1972, lon: 112.7336 },
  { name: 'Makassar (Soekarno-Hatta)', lat: -5.1155, lon: 119.4061 },
  { name: 'Batam (Batu Ampar)', lat: 1.1636, lon: 104.0005 },
  { name: 'Singapore Strait', lat: 1.2644, lon: 103.822 },
  { name: 'Bali (Benoa)', lat: -8.7448, lon: 115.2116 },
];

const INITIAL_TRAFFIC: TrafficReport[] = [
  { id: 't1', label: 'Heavy Congestion', severity: 'heavy', lat: -6.1862, lon: 106.8283, note: 'Sudirman–Thamrin corridor · +18 min delay' },
  { id: 't2', label: 'Port Vessel Queue', severity: 'moderate', lat: -6.112, lon: 106.895, note: 'Container berth approach · moderate flow' },
  { id: 't3', label: 'Sea Swell Advisory', severity: 'hazard', lat: -5.85, lon: 106.2, note: 'Java Sea sector · 1.5–2.2 m waves' },
];

export const MapsModule: React.FC<MapsModuleProps> = ({ lang, isOnline }) => {
  const isId = lang === 'id' || lang === 'ms';
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const seaOverlayRef = useRef<L.TileLayer | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const [layer, setLayer] = useState<MapLayerId>('tactical');
  const [originIdx, setOriginIdx] = useState(0);
  const [destIdx, setDestIdx] = useState(1);
  const [speedKnots, setSpeedKnots] = useState(20);
  const [userPos, setUserPos] = useState<{ lat: number; lon: number } | null>(null);
  const [traffic, setTraffic] = useState<TrafficReport[]>(INITIAL_TRAFFIC);
  const [newReportText, setNewReportText] = useState('');
  const [showTraffic, setShowTraffic] = useState(true);
  const [gpsMsg, setGpsMsg] = useState('');

  const origin = PRESET_PORTS[originIdx];
  const dest = PRESET_PORTS[destIdx];
  const leg = calculateNavalLeg(origin.lat, origin.lon, dest.lat, dest.lon, speedKnots);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      center: [-6.5, 109.5],
      zoom: 6,
      zoomControl: true,
    });
    mapRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    if (seaOverlayRef.current) {
      map.removeLayer(seaOverlayRef.current);
      seaOverlayRef.current = null;
    }

    if (isOnline) {
      const urls: Record<MapLayerId, string> = {
        street: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        tactical: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        nautical: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      };
      tileLayerRef.current = L.tileLayer(urls[layer], {
        maxZoom: 18,
        attribution: '© OSM / Esri / CARTO',
      }).addTo(map);

      if (layer === 'nautical' || layer === 'tactical') {
        seaOverlayRef.current = L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
          maxZoom: 18,
          opacity: 0.78,
        }).addTo(map);
      }
    }
  }, [layer, isOnline]);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersRef.current;
    if (!map || !group) return;
    group.clearLayers();

    if (routeLineRef.current) {
      map.removeLayer(routeLineRef.current);
      routeLineRef.current = null;
    }

    const startLatLng: L.LatLngExpression = [origin.lat, origin.lon];
    const endLatLng: L.LatLngExpression = [dest.lat, dest.lon];

    routeLineRef.current = L.polyline([startLatLng, endLatLng], {
      color: '#43d9ff',
      weight: 3,
      dashArray: '8 6',
    }).addTo(map);

    L.circleMarker(startLatLng, { radius: 7, color: '#3ee6a0', fillColor: '#3ee6a0', fillOpacity: 0.85 })
      .bindPopup(`<b>Start:</b> ${origin.name}`)
      .addTo(group);
    L.circleMarker(endLatLng, { radius: 7, color: '#ffb347', fillColor: '#ffb347', fillOpacity: 0.85 })
      .bindPopup(`<b>Dest:</b> ${dest.name}`)
      .addTo(group);

    if (userPos) {
      L.circleMarker([userPos.lat, userPos.lon], { radius: 8, color: '#43d9ff', fillColor: '#3d7bff', fillOpacity: 0.9 })
        .bindPopup('GPS Live Position')
        .addTo(group);
    }

    if (showTraffic) {
      for (const rep of traffic) {
        const col = rep.severity === 'heavy' ? '#ff6b7d' : rep.severity === 'hazard' ? '#ffb347' : '#43d9ff';
        L.circleMarker([rep.lat, rep.lon], { radius: 8, color: col, fillColor: col, fillOpacity: 0.55 })
          .bindPopup(`<b>${rep.label}</b><br/>${rep.note}`)
          .addTo(group);
      }
    }

    map.fitBounds(L.latLngBounds([startLatLng, endLatLng]).pad(0.25), { maxZoom: 12 });
  }, [origin, dest, userPos, traffic, showTraffic]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      setGpsMsg(isId ? 'GPS tidak didukung perangkat ini.' : 'GPS unavailable on this device.');
      return;
    }
    setGpsMsg(isId ? 'Mencari sinyal GPS...' : 'Acquiring GPS lock...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setUserPos(next);
        mapRef.current?.setView([next.lat, next.lon], 13);
        setGpsMsg(`${next.lat.toFixed(4)}, ${next.lon.toFixed(4)}`);
      },
      () => setGpsMsg(isId ? 'Izin lokasi ditolak / sinyal lemah.' : 'Location permission denied / weak signal.'),
      { timeout: 8000 }
    );
  };

  const addTrafficReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportText.trim()) return;
    const center = mapRef.current?.getCenter() || { lat: origin.lat, lng: origin.lon };
    setTraffic((prev) => [
      {
        id: `t-${Date.now()}`,
        label: isId ? 'Laporan Pengguna' : 'Field Report',
        severity: 'hazard',
        lat: center.lat,
        lon: center.lng,
        note: newReportText.trim(),
      },
      ...prev,
    ]);
    setNewReportText('');
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {!isOnline && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{isId ? 'Mode luring aktif — menampilkan grid koordinat & kalkulasi rute offline.' : 'Offline mode — showing vector route coordinates & offline calculations.'}</span>
        </div>
      )}

      {/* Layer selector & GPS bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-black/25 border border-[var(--line)]">
          {([
            ['tactical', isId ? 'Taktis' : 'Tactical'],
            ['satellite', isId ? 'Satelit (Earth)' : 'Satellite'],
            ['street', isId ? 'Peta Jalan' : 'Street'],
            ['nautical', isId ? 'Peta Laut' : 'Nautical'],
          ] as Array<[MapLayerId, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayer(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition whitespace-nowrap ${
                layer === id ? 'bg-[var(--a1)] text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTraffic((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition whitespace-nowrap ${
              showTraffic
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'border-[var(--line)] text-[var(--muted)]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {isId ? 'Info Macet & Bahaya' : 'Traffic & Hazards'}
          </button>
          <button
            type="button"
            onClick={locateMe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line2)] bg-[var(--surface2)] text-xs font-medium hover:border-[var(--a1)] transition whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5 text-[var(--a1)]" />
            {isId ? 'GPS Saya' : 'My GPS'}
          </button>
        </div>
      </div>
      {gpsMsg && <div className="text-xs font-mono-tab text-[var(--a1)]">{gpsMsg}</div>}

      {/* Map canvas */}
      <div className="relative rounded-xl overflow-hidden border border-[var(--line)] h-[320px] sm:h-[380px] w-full bg-[#040d18]">
        <div ref={mapElRef} className="w-full h-full z-0" />
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-[400] px-2.5 py-1 rounded-md bg-black/65 text-[11px] font-mono-tab text-[#b6f1ff] border border-white/15 flex items-center gap-1.5">
          <Layers className="w-3 h-3" />
          <span>{layer.toUpperCase()} · {isOnline ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>

      {/* Route planner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-xl glass-panel">
        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1"><Navigation className="w-3 h-3 text-emerald-400" /> {isId ? 'Titik Awal' : 'Origin'}</span>
          <select
            value={originIdx}
            onChange={(e) => setOriginIdx(Number(e.target.value))}
            className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-2 text-sm text-[var(--text)]"
          >
            {PRESET_PORTS.map((p, i) => (
              <option key={p.name} value={i}>{p.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-1"><RouteIcon className="w-3 h-3 text-amber-400" /> {isId ? 'Tujuan' : 'Destination'}</span>
          <select
            value={destIdx}
            onChange={(e) => setDestIdx(Number(e.target.value))}
            className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-2 text-sm text-[var(--text)]"
          >
            {PRESET_PORTS.map((p, i) => (
              <option key={p.name} value={i}>{p.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          <span>{isId ? 'Kecepatan (knot)' : 'Speed (knots)'}: <strong className="text-[var(--a1)] font-mono-tab">{speedKnots} kt</strong></span>
          <input
            type="range"
            min={5}
            max={45}
            value={speedKnots}
            onChange={(e) => setSpeedKnots(Number(e.target.value))}
            className="mt-2 accent-[#43d9ff]"
          />
        </label>

        <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[var(--line)]">
          <div>
            <div className="text-[11px] text-[var(--faint)]">{isId ? 'Jarak' : 'Distance'}</div>
            <div className="text-base font-mono-tab font-semibold text-[var(--a1)]">{leg.distanceKm} km</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--faint)]">{isId ? 'Mil Laut' : 'Nautical Miles'}</div>
            <div className="text-base font-mono-tab font-semibold">{leg.distanceNm} NM</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--faint)]">{isId ? 'Arah / Heading' : 'Bearing'}</div>
            <div className="text-base font-mono-tab font-semibold">{leg.bearingDeg}° {leg.cardinal}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--faint)]">ETA ({speedKnots} kt)</div>
            <div className="text-base font-mono-tab font-semibold text-emerald-400">{leg.etaFormatted}</div>
          </div>
        </div>
      </div>

      {/* Waze-style quick hazard report */}
      <form onSubmit={addTrafficReport} className="flex gap-2">
        <input
          type="text"
          value={newReportText}
          onChange={(e) => setNewReportText(e.target.value)}
          placeholder={isId ? 'Laporkan macet, gelombang tinggi, atau hambatan (ala Waze)...' : 'Report traffic jam, rough swell, or road hazard (Waze-style)...'}
          className="flex-1 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm text-[var(--text)] focus:border-[var(--a1)] outline-none"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition whitespace-nowrap"
        >
          {isId ? 'Laporkan' : 'Report'}
        </button>
      </form>

      {/* Active traffic feed */}
      <div className="flex flex-col divide-y divide-[var(--line)] rounded-xl glass-panel px-3.5">
        {traffic.map((t) => (
          <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-semibold text-[var(--text)]">{t.label}</div>
              <div className="text-[var(--muted)]">{t.note}</div>
            </div>
            <span className={`font-mono-tab shrink-0 ${t.severity === 'heavy' ? 'text-rose-400' : t.severity === 'hazard' ? 'text-amber-300' : 'text-[var(--a1)]'}`}>
              {t.lat.toFixed(2)}, {t.lon.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
