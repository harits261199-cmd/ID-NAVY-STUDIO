import React, { useRef, useState } from 'react';
import { Film, Music, Mic, Square, Upload, Copy, Check } from 'lucide-react';
import type { LangCode } from '../types';

interface MediaModuleProps {
  lang: LangCode;
  isOnline: boolean;
}

export const MediaModule: React.FC<MediaModuleProps> = ({ lang, isOnline }) => {
  const isId = lang === 'id' || lang === 'ms';
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'audio' | 'video'>('audio');
  const [mediaName, setMediaName] = useState('');
  const [playbackRate, setPlaybackRate] = useState(1);

  // Voice Note Recorder & Transcribe
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [vnStatus, setVnStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const onFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setMediaName(file.name);
    setMediaType(file.type.startsWith('video/') ? 'video' : 'audio');
  };

  const transcribeBlob = async (blob: Blob) => {
    if (!isOnline) {
      setVnStatus(isId ? 'Mode luring: sambungkan internet untuk transkrip otomatis akurat via AI, atau gunakan dikte suara di layar utama.' : 'Offline mode: connect to transcribe recorded files via AI, or use live dictation on the main console.');
      return;
    }
    setTranscribing(true);
    setVnStatus(isId ? 'Mengubah voice note menjadi teks...' : 'Transcribing voice note...');
    try {
      const reader = new FileReader();
      const base64: string = await new Promise((resolve, reject) => {
        reader.onloadend = () => {
          const res = String(reader.result || '');
          resolve(res.split(',')[1] || '');
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      const resp = await fetch('/api/ai/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64,
          mimeType: blob.type || 'audio/webm',
          lang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setVnStatus(data.error || 'Transcription error');
      } else {
        setTranscript(data.transcript || '');
        setVnStatus(isId ? 'Transkripsi selesai.' : 'Transcription complete.');
      }
    } catch (err) {
      setVnStatus(err instanceof Error ? err.message : 'Transcription failed');
    } finally {
      setTranscribing(false);
    }
  };

  const toggleRecording = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (mediaUrl) URL.revokeObjectURL(mediaUrl);
        setMediaUrl(URL.createObjectURL(blob));
        setMediaType('audio');
        setMediaName(`voice-note-${new Date().toLocaleTimeString()}.webm`);
        void transcribeBlob(blob);
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      setVnStatus(isId ? 'Merekam voice note...' : 'Recording voice note...');
    } catch {
      setVnStatus(isId ? 'Izin mikrofon ditolak atau tidak tersedia.' : 'Microphone permission denied or unavailable.');
    }
  };

  const onVnUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void transcribeBlob(file);
  };

  const copyText = async () => {
    if (!transcript) return;
    await navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Video & Audio Player */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-display font-semibold flex items-center gap-2">
            {mediaType === 'video' ? <Film className="w-4 h-4 text-[var(--a1)]" /> : <Music className="w-4 h-4 text-[var(--a1)]" />}
            {isId ? 'Pemutar Video & Lagu Lokal (Offline-Ready)' : 'Local Video & Audio Player'}
          </h3>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line2)] text-xs font-medium cursor-pointer hover:border-[var(--a1)] transition">
            <Upload className="w-3.5 h-3.5 text-[var(--a1)]" />
            {isId ? 'Buka File Media' : 'Open Media File'}
            <input type="file" accept="audio/*,video/*" onChange={onFilePick} className="hidden" />
          </label>
        </div>

        {mediaUrl ? (
          <div className="flex flex-col gap-2">
            <div className="text-xs font-mono-tab text-[var(--muted)] truncate">{mediaName}</div>
            {mediaType === 'video' ? (
              <video
                src={mediaUrl}
                controls
                onLoadedMetadata={(e) => { (e.currentTarget as HTMLVideoElement).playbackRate = playbackRate; }}
                className="w-full max-h-[300px] rounded-lg bg-black"
              />
            ) : (
              <audio
                src={mediaUrl}
                controls
                onLoadedMetadata={(e) => { (e.currentTarget as HTMLAudioElement).playbackRate = playbackRate; }}
                className="w-full"
              />
            )}
            <label className="text-xs text-[var(--muted)] flex items-center gap-3">
              <span>{isId ? 'Kecepatan' : 'Speed'}: <strong className="font-mono-tab text-[var(--a1)]">{playbackRate.toFixed(1)}×</strong></span>
              <input type="range" min={0.5} max={2} step={0.1} value={playbackRate} onChange={(e) => setPlaybackRate(Number(e.target.value))} className="accent-[#43d9ff] flex-1 max-w-[180px]" />
            </label>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[var(--line)] py-8 text-center text-xs text-[var(--muted)]">
            {isId ? 'Pilih file MP4, WebM, MP3, WAV, M4A dari perangkat untuk diputar langsung.' : 'Choose any local MP4, WebM, MP3, WAV, or M4A file to play instantly.'}
          </div>
        )}
      </div>

      {/* Voice Note -> Text */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <h3 className="text-sm font-display font-semibold flex items-center gap-2">
          <Mic className="w-4 h-4 text-[var(--a1)]" />
          {isId ? 'Voice Note → Teks (Rekam atau Unggah Audio)' : 'Voice Note → Text Transcription'}
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={toggleRecording}
            disabled={transcribing}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
              recording
                ? 'bg-rose-500 text-white'
                : 'bg-[var(--a1)] text-[var(--ink)] hover:opacity-90'
            }`}
          >
            {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {recording ? (isId ? 'Stop & Transkrip' : 'Stop & Transcribe') : (isId ? 'Rekam Voice Note' : 'Record Voice Note')}
          </button>

          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--line2)] text-xs font-medium cursor-pointer hover:border-[var(--a1)] transition">
            <Upload className="w-3.5 h-3.5 text-[var(--a1)]" />
            {isId ? 'Unggah Audio (.mp3/.wav/.m4a)' : 'Upload Audio'}
            <input type="file" accept="audio/*" onChange={onVnUpload} className="hidden" />
          </label>
        </div>

        {vnStatus && <div className="text-xs font-mono-tab text-[var(--a1)]">{vnStatus}</div>}

        <div className="relative">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            rows={5}
            placeholder={isId ? 'Hasil transkripsi voice note akan muncul di sini...' : 'Voice note transcript appears here...'}
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-3 text-sm text-[var(--text)] outline-none focus:border-[var(--a1)]"
          />
          {transcript && (
            <button
              type="button"
              onClick={copyText}
              className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-black/40 text-xs hover:text-[var(--a1)]"
              aria-label="Copy transcript"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
