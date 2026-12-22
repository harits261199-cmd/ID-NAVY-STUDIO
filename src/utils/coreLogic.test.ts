import test from 'node:test';
import assert from 'node:assert/strict';
import { tryLocalCommand } from './localCommandEngine';
import { calculateNavalLeg, decodeMorse, encodeMorse, formatDMS, toNatoPhonetic } from './navalUtils';
import { computeBoxDimensions, spanFromFov, calibratePixelScale } from './measureUtils';
import { convertDocumentText, csvToJsonObjects } from './docUtils';
import { classifyDeviceClass, selectAdaptiveQuality } from './hardwareProfiler';

test('localCommandEngine calculates arithmetic instantly offline', () => {
  const res = tryLocalCommand('hitung 250 * 48', 'id', 'jarvis');
  assert.equal(res.handled, true);
  assert.equal(res.reply, '250 * 48 = 12000');
});

test('localCommandEngine parses timer and note creation', () => {
  const t = tryLocalCommand('set timer 5 menit', 'id', 'jarvis');
  assert.equal(t.handled, true);
  assert.deepEqual(t.action, { type: 'create_timer', seconds: 300, label: '5 menit' });

  const n = tryLocalCommand('buat catatan rapat armada pukul 08:00', 'id', 'friday');
  assert.equal(n.handled, true);
  assert.equal(n.action.type, 'create_note');
});

test('localCommandEngine switches persona, language, and opens modules', () => {
  const p = tryLocalCommand('ganti ke friday', 'id', 'jarvis');
  assert.deepEqual(p.action, { type: 'set_persona', persona: 'friday' });

  const l = tryLocalCommand('switch to english', 'id', 'jarvis');
  assert.deepEqual(l.action, { type: 'set_lang', lang: 'en' });

  const m = tryLocalCommand('buka peta & cek macet', 'id', 'jarvis');
  assert.deepEqual(m.action, { type: 'open_module', module: 'maps' });
});

test('navalUtils computes Haversine nautical miles, bearing, NATO & Morse', () => {
  // Jakarta (-6.2, 106.8) to Surabaya (-7.25, 112.75)
  const leg = calculateNavalLeg(-6.2, 106.8, -7.25, 112.75, 20);
  assert.ok(leg.distanceKm > 600 && leg.distanceKm < 720);
  assert.ok(leg.distanceNm > 320 && leg.distanceNm < 390);
  assert.equal(leg.cardinal, 'E');

  assert.equal(toNatoPhonetic('ID'), 'India Delta');
  const morse = encodeMorse('SOS');
  assert.equal(morse, '... --- ...');
  assert.equal(decodeMorse(morse), 'SOS');
  assert.equal(formatDMS(-6.2, true), `6°12'0.0"S`);
});

test('measureUtils calculates LxWxH volume and FoV span accurately', () => {
  const span = spanFromFov(2.0, 60, 0.5);
  assert.ok(span > 110 && span < 120);

  const box = computeBoxDimensions(100, 50, 40);
  assert.equal(box.volumeLiters, 200);
  assert.equal(box.surfaceAreaCm2, 22000);
  assert.equal(calibratePixelScale(50, 200), 0.25);
});

test('docUtils converts CSV to JSON, Markdown, and HTML cleanly', () => {
  const csv = 'Unit,Knots\nKRI-1,24\nKRI-2,18';
  const objs = csvToJsonObjects(csv);
  assert.equal(objs.length, 2);
  assert.equal(objs[0].Unit, 'KRI-1');

  const json = convertDocumentText(csv, 'csv', 'json');
  assert.ok(json.includes('"KRI-2"'));

  const backToCsv = convertDocumentText(json, 'json', 'csv');
  assert.ok(backToCsv.includes('KRI-1,24'));

  const md = convertDocumentText(csv, 'csv', 'md');
  assert.ok(md.includes('| Unit | Knots |'));
});

test('hardwareProfiler classifies devices and adapts quality tiers', () => {
  assert.equal(classifyDeviceClass(240, 280, true), 'watch');
  assert.equal(classifyDeviceClass(390, 844, true), 'phone');
  assert.equal(classifyDeviceClass(1440, 900, false), 'desktop');

  const watchQ = selectAdaptiveQuality('watch', 2, 1, false, false, false);
  assert.equal(watchQ.qualityTier, 'watch');
  assert.equal(watchQ.recommendedBackend, 'cpu');

  const ultraQ = selectAdaptiveQuality('desktop', 12, 16, true, true, false);
  assert.equal(ultraQ.qualityTier, 'ultra');
  assert.equal(ultraQ.recommendedBackend, 'webgpu');
});
