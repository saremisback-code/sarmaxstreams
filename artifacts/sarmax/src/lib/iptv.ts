export interface Channel {
  id: string;
  name: string;
  logo: string;
  url: string;
  group: string;
  quality: string;
  geoBlocked: boolean;
  not247: boolean;
  featured?: boolean;
}

const M3U_SOURCES = [
  'https://iptv-org.github.io/iptv/categories/sports.m3u',
  'https://iptv-org.github.io/iptv/categories/news.m3u',
  'https://iptv-org.github.io/iptv/categories/general.m3u',
  'https://raw.githubusercontent.com/winnie3101/WinnieIPTV/main/Winnie.m3u',
  'https://raw.githubusercontent.com/sk9788/IPTV-List/main/Sport.m3u',
];

const DIRECT_CHANNELS: Channel[] = [
  {
    id: 'direct-lenz-sport-1',
    name: 'Sport Live HD',
    logo: '',
    url: 'https://lenz.splus.ir/PLTV/88888888/224/3221226845/index.m3u8',
    group: 'Sports',
    quality: 'HD',
    geoBlocked: false,
    not247: false,
    featured: true,
  },
];

async function fetchM3U(url: string): Promise<Channel[]> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const text = await res.text();
    return parseM3U(text);
  } catch {
    return [];
  }
}

function isUsable(c: Channel): boolean {
  return !c.geoBlocked && !c.not247 && c.url.startsWith('https://');
}

export type LoadStage = 'fetching' | 'done';

export interface LoadProgress {
  stage: LoadStage;
  done: number;
  total: number;
}

export async function loadChannels(
  onProgress?: (p: LoadProgress) => void,
): Promise<Channel[]> {
  onProgress?.({ stage: 'fetching', done: 0, total: 0 });

  const results = await Promise.allSettled(M3U_SOURCES.map(fetchM3U));

  const all: Channel[] = [...DIRECT_CHANNELS];
  const seen = new Set<string>(DIRECT_CHANNELS.map(c => c.url));

  for (const r of results) {
    if (r.status === 'fulfilled') {
      for (const ch of r.value) {
        if (!isUsable(ch)) continue;
        if (!seen.has(ch.url)) {
          seen.add(ch.url);
          all.push(ch);
        }
      }
    }
  }

  onProgress?.({ stage: 'done', done: all.length, total: all.length });
  return all;
}

function parseM3U(text: string): Channel[] {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const channels: Channel[] = [];
  let currentMeta: Partial<Channel> | null = null;

  for (const line of lines) {
    if (line.startsWith('#EXTINF:')) {
      const rawName = extractAfterLastComma(line);
      const logo = extractAttr(line, 'tvg-logo') || '';
      const id = extractAttr(line, 'tvg-id') || rawName;
      const group = (extractAttr(line, 'group-title') || 'General').split(';')[0];
      const quality = extractQuality(rawName);
      const geoBlocked = rawName.includes('[Geo-blocked]');
      const not247 = rawName.includes('[Not 24/7]');
      const name = rawName
        .replace(/\s*\([\d]+p\)/g, '')
        .replace(/\s*\[Geo-blocked\]/g, '')
        .replace(/\s*\[Not 24\/7\]/g, '')
        .trim();
      currentMeta = { id, name, logo, group, quality, geoBlocked, not247 };
    } else if (line.startsWith('#')) {
      continue;
    } else if (line.startsWith('http') && currentMeta) {
      channels.push({
        id: currentMeta.id || line,
        name: currentMeta.name || 'Unknown',
        logo: currentMeta.logo || '',
        url: line,
        group: currentMeta.group || 'General',
        quality: currentMeta.quality || '',
        geoBlocked: currentMeta.geoBlocked || false,
        not247: currentMeta.not247 || false,
        featured: false,
      });
      currentMeta = null;
    }
  }
  return channels.filter(c => !!c.url);
}

function extractAttr(line: string, attr: string): string {
  const m = line.match(new RegExp(`${attr}="([^"]*)"`, 'i'));
  return m ? m[1] : '';
}

function extractAfterLastComma(line: string): string {
  const idx = line.lastIndexOf(',');
  return idx >= 0 ? line.substring(idx + 1).trim() : '';
}

function extractQuality(name: string): string {
  const m = name.match(/\((\d+p)\)/);
  return m ? m[1] : '';
}
