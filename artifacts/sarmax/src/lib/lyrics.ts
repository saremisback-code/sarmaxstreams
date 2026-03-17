const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

function clean(s: string): string {
  return s
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/feat\..*$/i, '')
    .replace(/ft\..*$/i, '')
    .replace(/official.*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export async function fetchLyrics(artist: string, title: string): Promise<string | null> {
  const a = clean(artist.replace(/VEVO$/i, '').replace(/ - Topic$/i, ''));
  const t = clean(title);

  const endpoints = [
    `https://api.lyrics.ovh/v1/${encodeURIComponent(a)}/${encodeURIComponent(t)}`,
    `${CORS_PROXY}${encodeURIComponent(`https://api.lyrics.ovh/v1/${encodeURIComponent(a)}/${encodeURIComponent(t)}`)}`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      const data = await res.json();
      if (data.lyrics && data.lyrics.trim()) {
        return data.lyrics.trim().replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      }
    } catch { /* try next */ }
  }
  return null;
}
