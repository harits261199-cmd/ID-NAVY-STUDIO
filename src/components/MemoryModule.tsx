import React, { useState } from 'react';
import { Pin, Trash2, Plus, Clock, Bookmark } from 'lucide-react';
import type { LangCode, MemoryItem, TimerItem } from '../types';

interface MemoryModuleProps {
  lang: LangCode;
  items: MemoryItem[];
  timers: TimerItem[];
  onAddItem: (kind: MemoryItem['kind'], title: string, content: string, group: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onDeleteTimer: (id: string) => void;
  onAddTimer: (seconds: number, label: string) => void;
}

export const MemoryModule: React.FC<MemoryModuleProps> = ({
  lang,
  items,
  timers,
  onAddItem,
  onTogglePin,
  onDeleteItem,
  onDeleteTimer,
  onAddTimer,
}) => {
  const isId = lang === 'id' || lang === 'ms';
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | MemoryItem['kind']>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newGroup, setNewGroup] = useState('Umum');
  const [newKind, setNewKind] = useState<MemoryItem['kind']>('note');

  const filtered = items
    .filter((i) => (kindFilter === 'all' ? true : i.kind === kindFilter))
    .filter((i) => `${i.title} ${i.content} ${i.group}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt - a.createdAt);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    onAddItem(newKind, newTitle.trim() || newContent.slice(0, 30), newContent.trim(), newGroup.trim() || 'Umum');
    setNewTitle('');
    setNewContent('');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Active Timers */}
      <div className="rounded-xl glass-panel p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-display font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--a1)]" /> Timer
          </h3>
          <div className="flex gap-1.5">
            {[60, 300, 900].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onAddTimer(sec, `${sec / 60} min`)}
                className="px-2.5 py-1 rounded border border-[var(--line2)] text-xs font-mono-tab hover:border-[var(--a1)] transition"
              >
                +{sec / 60}m
              </button>
            ))}
          </div>
        </div>
        {timers.length === 0 ? (
          <div className="text-xs text-[var(--muted)]">{isId ? 'Belum ada timer aktif.' : 'No active timers.'}</div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {timers.map((t) => {
              const rem = Math.max(0, Math.ceil((t.endAt - Date.now()) / 1000));
              const m = Math.floor(rem / 60);
              const s = rem % 60;
              return (
                <div key={t.id} className="py-2 flex items-center justify-between text-xs font-mono-tab">
                  <span className="font-sans text-[var(--text)]">{t.label}</span>
                  <div className="flex items-center gap-3">
                    <span className={t.done || rem === 0 ? 'text-emerald-400 font-semibold' : 'text-[var(--a1)]'}>
                      {t.done || rem === 0 ? (isId ? 'SELESAI' : 'DONE') : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`}
                    </span>
                    <button type="button" aria-label={`Delete timer ${t.label}`} onClick={() => onDeleteTimer(t.id)} className="text-[var(--faint)] hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Note / Memory / Routine */}
      <form onSubmit={handleSubmit} className="rounded-xl glass-panel p-4 flex flex-col gap-2.5">
        <div className="flex flex-wrap gap-2">
          <select value={newKind} onChange={(e) => setNewKind(e.target.value as MemoryItem['kind'])} className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-1.5 text-xs">
            <option value="note">{isId ? 'Catatan' : 'Note'}</option>
            <option value="memory">{isId ? 'Memori' : 'Memory'}</option>
            <option value="routine">{isId ? 'Rutinitas' : 'Routine'}</option>
          </select>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={isId ? 'Judul...' : 'Title...'}
            className="flex-1 min-w-[140px] rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-1.5 text-xs"
          />
          <input
            type="text"
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            placeholder={isId ? 'Grup' : 'Group'}
            className="w-28 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder={isId ? 'Isi catatan atau memori...' : 'Note or memory details...'}
            className="flex-1 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-2 text-sm"
          />
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-[var(--a1)] text-[var(--ink)] text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> {isId ? 'Simpan' : 'Save'}
          </button>
        </div>
      </form>

      {/* Search & filter */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isId ? 'Cari memori atau grup...' : 'Search memories or groups...'}
          className="flex-1 min-w-[160px] rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 py-1.5 text-xs"
        />
        <div className="flex gap-1 p-1 rounded-lg bg-black/25 border border-[var(--line)]">
          {(['all', 'note', 'memory', 'routine'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={`px-2.5 py-1 rounded text-xs transition ${kindFilter === k ? 'bg-[var(--a1)] text-[var(--ink)] font-semibold' : 'text-[var(--muted)]'}`}
            >
              {k === 'all' ? (isId ? 'Semua' : 'All') : k}
            </button>
          ))}
        </div>
      </div>

      {/* Items list */}
      {filtered.length === 0 ? (
        <div className="text-center py-8 text-xs text-[var(--muted)] flex flex-col items-center gap-2">
          <Bookmark className="w-5 h-5 opacity-50" />
          <span>{isId ? 'Belum ada item yang cocok.' : 'No matching items yet.'}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-xl glass-panel p-3.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[var(--text)] truncate">{item.title}</span>
                  <span className="text-[var(--faint)] font-mono-tab">· {item.kind} · {item.group}</span>
                </div>
                {item.content && <p className="text-xs text-[var(--muted)] mt-1 break-words">{item.content}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={`Pin ${item.title}`}
                  onClick={() => onTogglePin(item.id)}
                  className={`p-1.5 rounded hover:bg-white/10 ${item.pinned ? 'text-amber-300' : 'text-[var(--faint)]'}`}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1.5 rounded hover:bg-white/10 text-[var(--faint)] hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
