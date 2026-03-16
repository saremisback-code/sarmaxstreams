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
];

async function fetchM3U(url: string): Promise<Channel[]> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];
    const text = await res.text();
    return parseM3U(text);
  } catch {
    return [];
  }
}

function isUsable(c: Channel): boolean {
  return !c.geoBlocked && !c.not247;
}

export async function fetchChannels(): Promise<Channel[]> {
  const all = await fetchM3U(M3U_SOURCES[0]);
  const usable = all.filter(isUsable);
  const popular = usable.filter(c => isPopularChannel(c.name));
  return popular.length >= 10 ? popular : usable.slice(0, 60);
}

export async function fetchAllChannels(): Promise<Channel[]> {
  const results = await Promise.allSettled(M3U_SOURCES.map(fetchM3U));
  const all: Channel[] = [];
  const seen = new Set<string>();
  for (const r of results) {
    if (r.status === 'fulfilled') {
      for (const ch of r.value) {
        if (!isUsable(ch)) continue;
        const key = ch.url;
        if (!seen.has(key)) {
          seen.add(key);
          all.push(ch);
        }
      }
    }
  }
  return all;
}

const POPULAR_KEYWORDS = [
  'bein', 'ESPN', 'Eurosport', 'SuperSport', 'Sky Sport', 'DAZN',
  'TNT Sport', 'Fox Sport', 'NBC Sport', 'Canal+', 'Canal Plus', 'Astro Sport',
  'Star Sport', 'Sony Sport', 'Willow', 'TEN Sport', 'RMC Sport',
  'Telefoot', 'Sport TV', 'LaLiga', 'Alkass', 'Movistar',
  'Eleven Sport', 'Setanta', 'Optus Sport', 'CBS Sport', 'NFL Network',
  'NBA TV', 'Golf Channel', 'Tennis Channel', 'Olympic',
  'Motor Trend', 'FS1', 'FS2', 'BEK Sport', 'Arryadia', 'BahRain Sport',
  'CBC Sport', 'Golazo', 'FloSport', 'Marquee', 'MAVTV', 'nhl', 'NFL',
  'Barca TV', 'Real Madrid', 'Stadium', 'Yahoo Sport', 'fuboTV',
  'BellatorMMA', 'UFC', 'One Championship', 'PFL',
  'beIN SPORTS', 'beIN Sports', 'Al Jazeera', 'CNN', 'BBC', 'France 24',
  'EuroNews', 'DW', 'NHK', 'RT ', 'Sky News', 'CGTN', 'Bloomberg',
];

function isPopularChannel(name: string): boolean {
  const lower = name.toLowerCase();
  return POPULAR_KEYWORDS.some(kw => lower.includes(kw.toLowerCase()));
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
        featured: isPopularChannel(currentMeta.name || ''),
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
