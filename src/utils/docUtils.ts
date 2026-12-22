export type DocFormat = 'txt' | 'md' | 'html' | 'json' | 'csv';

export function csvToRows(csv: string): string[][] {
  return csv
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const cells: string[] = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === ',' && !inQuotes) {
          cells.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    });
}

export function rowsToCsv(rows: string[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? '');
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\n');
}

export function csvToJsonObjects(csv: string): Record<string, string>[] {
  const rows = csvToRows(csv);
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h || `col_${i + 1}`] = row[i] ?? '';
    });
    return obj;
  });
}

export function convertDocumentText(input: string, from: DocFormat, to: DocFormat): string {
  const text = input.trim();
  if (!text) return '';
  if (from === to) return text;

  // Normalize to plain lines or structured table when CSV/JSON
  if (from === 'csv' && to === 'json') {
    return JSON.stringify(csvToJsonObjects(text), null, 2);
  }
  if (from === 'json' && to === 'csv') {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (arr.length === 0) return '';
    const keys = Array.from(new Set(arr.flatMap((item) => Object.keys(item as Record<string, unknown>))));
    const rows = [keys, ...arr.map((item) => keys.map((k) => String((item as Record<string, unknown>)[k] ?? '')))];
    return rowsToCsv(rows);
  }
  if (from === 'csv' && to === 'md') {
    const rows = csvToRows(text);
    if (rows.length === 0) return '';
    const sep = rows[0].map(() => '---');
    return [
      `| ${rows[0].join(' | ')} |`,
      `| ${sep.join(' | ')} |`,
      ...rows.slice(1).map((r) => `| ${r.join(' | ')} |`),
    ].join('\n');
  }
  if (from === 'csv' && to === 'html') {
    const rows = csvToRows(text);
    if (rows.length === 0) return '';
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const head = `<tr>${rows[0].map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`;
    const body = rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n');
    return `<table>\n<thead>\n${head}\n</thead>\n<tbody>\n${body}\n</tbody>\n</table>`;
  }
  if (to === 'html') {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const htmlBody = text
      .split(/\n{2,}/)
      .map((para) => {
        if (para.startsWith('# ')) return `<h1>${esc(para.slice(2))}</h1>`;
        if (para.startsWith('## ')) return `<h2>${esc(para.slice(3))}</h2>`;
        return `<p>${esc(para).replace(/\n/g, '<br/>')}</p>`;
      })
      .join('\n');
    return `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>ID NAVY Export</title></head>\n<body>\n${htmlBody}\n</body>\n</html>`;
  }
  if (to === 'json') {
    return JSON.stringify({ sourceFormat: from, content: text, lines: text.split(/\r?\n/) }, null, 2);
  }
  if (to === 'txt') {
    return text.replace(/<[^>]+>/g, '').replace(/^#+\s*/gm, '').replace(/[*_`]/g, '').trim();
  }
  if (to === 'md') {
    return text.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n').replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n').replace(/<[^>]+>/g, '').trim();
  }
  if (to === 'csv') {
    const lines = text.split(/\r?\n/).filter(Boolean);
    return rowsToCsv([['line', 'content'], ...lines.map((l, i) => [String(i + 1), l])]);
  }
  return text;
}
