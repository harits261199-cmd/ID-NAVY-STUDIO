import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { FileText, Download, Upload, ArrowRightLeft, Printer } from 'lucide-react';
import { convertDocumentText, type DocFormat } from '../utils/docUtils';
import type { LangCode } from '../types';

interface DocsModuleProps {
  lang: LangCode;
}

const SAMPLE_CSV = `Vessel,Class,Speed_Knots,Sector\nKRI-Nusantara,Frigate,28,Java Sea\nKRI-Baruna,Survey,16,Makassar Strait\nKRI-Cakra,Submarine,20,Natuna Sector`;

export const DocsModule: React.FC<DocsModuleProps> = ({ lang }) => {
  const isId = lang === 'id' || lang === 'ms';
  const [fromFmt, setFromFmt] = useState<DocFormat>('csv');
  const [toFmt, setToFmt] = useState<DocFormat>('json');
  const [inputText, setInputText] = useState(SAMPLE_CSV);
  const [outputText, setOutputText] = useState(() => convertDocumentText(SAMPLE_CSV, 'csv', 'json'));
  const [fileName, setFileName] = useState('fleet_manifest.csv');
  const [statusMsg, setStatusMsg] = useState('');

  const handleConvert = (src = inputText, from = fromFmt, to = toFmt) => {
    try {
      const converted = convertDocumentText(src, from, to);
      setOutputText(converted);
      setStatusMsg(isId ? `Dikonversi: ${from.toUpperCase()} → ${to.toUpperCase()}` : `Converted: ${from.toUpperCase()} → ${to.toUpperCase()}`);
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Conversion error');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    // Excel / XLSX real parsing via SheetJS
    if (ext === 'xlsx' || ext === 'xls') {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const csv = XLSX.utils.sheet_to_csv(sheet);
      setFromFmt('csv');
      setInputText(csv);
      handleConvert(csv, 'csv', toFmt);
      setStatusMsg(isId ? `Excel dibaca: ${wb.SheetNames[0]}` : `Excel parsed: ${wb.SheetNames[0]}`);
      return;
    }

    // Text-based documents (TXT, MD, CSV, JSON, HTML, XML, RTF)
    const text = await file.text();
    const detected: DocFormat =
      ext === 'json' ? 'json' :
      ext === 'csv' ? 'csv' :
      ext === 'md' ? 'md' :
      ext === 'html' || ext === 'htm' ? 'html' : 'txt';
    setFromFmt(detected);
    setInputText(text.slice(0, 100000));
    handleConvert(text.slice(0, 100000), detected, toFmt);
  };

  const downloadOutput = () => {
    const base = fileName.replace(/\.[^.]+$/, '') || 'idnavy-export';
    const blob = new Blob([outputText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}.${toFmt}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadXlsx = () => {
    try {
      const wb = XLSX.utils.book_new();
      let ws: XLSX.WorkSheet;
      if (fromFmt === 'csv') {
        const rows = inputText.trim().split(/\r?\n/).map((r) => r.split(','));
        ws = XLSX.utils.aoa_to_sheet(rows);
      } else {
        const lines = inputText.trim().split(/\r?\n/).map((l, i) => [i + 1, l]);
        ws = XLSX.utils.aoa_to_sheet([['Row', 'Content'], ...lines]);
      }
      XLSX.utils.book_append_sheet(wb, ws, 'ID_NAVY');
      const base = fileName.replace(/\.[^.]+$/, '') || 'idnavy-export';
      XLSX.writeFile(wb, `${base}.xlsx`);
      setStatusMsg(isId ? 'File Excel (.xlsx) berhasil diunduh.' : 'Excel (.xlsx) exported.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'XLSX export failed');
    }
  };

  const exportDocxCompatible = () => {
    const base = fileName.replace(/\.[^.]+$/, '') || 'idnavy-doc';
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${base}</title></head><body><pre style="font-family:Calibri,sans-serif;white-space:pre-wrap">${outputText.replace(/</g, '&lt;')}</pre></body></html>`;
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${base}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg(isId ? 'Dokumen Word (.doc) diunduh.' : 'Word (.doc) downloaded.');
  };

  const printToPdf = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--line2)] bg-[var(--surface2)] text-xs font-medium cursor-pointer hover:border-[var(--a1)] transition">
          <Upload className="w-4 h-4 text-[var(--a1)]" />
          <span>{isId ? 'Buka File (Excel, CSV, TXT, MD, JSON, HTML)' : 'Open File (Excel, CSV, TXT, MD, JSON, HTML)'}</span>
          <input type="file" accept=".xlsx,.xls,.csv,.txt,.md,.json,.html,.htm,.doc,.xml" onChange={handleFileUpload} className="hidden" />
        </label>
        <span className="text-xs font-mono-tab text-[var(--muted)]">{fileName}</span>
      </div>

      {/* Format selectors */}
      <div className="flex flex-wrap items-center gap-2">
        <select value={fromFmt} onChange={(e) => setFromFmt(e.target.value as DocFormat)} className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-1.5 text-xs">
          <option value="csv">CSV / Excel</option>
          <option value="json">JSON</option>
          <option value="md">Markdown</option>
          <option value="html">HTML</option>
          <option value="txt">TXT / Word</option>
        </select>
        <ArrowRightLeft className="w-4 h-4 text-[var(--a1)]" />
        <select value={toFmt} onChange={(e) => { const next = e.target.value as DocFormat; setToFmt(next); handleConvert(inputText, fromFmt, next); }} className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-1.5 text-xs">
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
          <option value="md">Markdown</option>
          <option value="html">HTML</option>
          <option value="txt">TXT</option>
        </select>
        <button
          type="button"
          onClick={() => handleConvert()}
          className="px-3.5 py-1.5 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition"
        >
          {isId ? 'Konversi' : 'Convert'}
        </button>
      </div>

      {/* Editors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-[var(--muted)] flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> {isId ? 'Sumber Data' : 'Source'}</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={10}
            className="rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-3 font-mono-tab text-xs text-[var(--text)] resize-y outline-none focus:border-[var(--a1)]"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-[var(--muted)]">{isId ? 'Hasil Konversi' : 'Output Preview'}</label>
          <textarea
            value={outputText}
            readOnly
            rows={10}
            className="rounded-xl border border-[var(--line)] bg-black/25 p-3 font-mono-tab text-xs text-[var(--a1)] resize-y outline-none"
          />
        </div>
      </div>

      {/* Export actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={downloadOutput} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold hover:opacity-90 transition">
          <Download className="w-3.5 h-3.5" /> {isId ? `Unduh .${toFmt}` : `Download .${toFmt}`}
        </button>
        <button type="button" onClick={downloadXlsx} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium hover:border-[var(--a1)] transition">
          <Download className="w-3.5 h-3.5 text-emerald-400" /> Excel (.xlsx)
        </button>
        <button type="button" onClick={exportDocxCompatible} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium hover:border-[var(--a1)] transition">
          <Download className="w-3.5 h-3.5 text-sky-400" /> Word (.doc)
        </button>
        <button type="button" onClick={printToPdf} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium hover:border-[var(--a1)] transition">
          <Printer className="w-3.5 h-3.5 text-amber-300" /> {isId ? 'Cetak / PDF' : 'Print / PDF'}
        </button>
      </div>
      {statusMsg && <div className="text-xs font-mono-tab text-emerald-400">{statusMsg}</div>}
    </div>
  );
};
