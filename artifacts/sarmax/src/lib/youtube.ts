const YOUTUBE_API_KEY = 'AIzaSyAt5iYYiu4wUAlqEnA22xhgHMIBq488_e4';

export interface YouTubeSearchResult {
  id: string;
  title: string;
  artist: string;
  thumbnail: string;
  duration: string;
  durationSecs: number;
}

export type Track = YouTubeSearchResult;

const SONG_MAX_SECS = 8 * 60;
const SONG_MIN_SECS = 60;
const NON_SONG = /full album|full concert|full movie|documentary|interview|podcast|episode|compilation|karaoke|tutorial|how to|react to|reaction/i;

const INVIDIOUS = [
  'https://invidious.privacyredirect.com',
  'https://iv.datura.network',
  'https://invidious.nerdvpn.de',
  'https://yt.cdaut.de',
];

function isSong(durationSecs: number, title: string): boolean {
  return durationSecs >= SONG_MIN_SECS && durationSecs <= SONG_MAX_SECS && !NON_SONG.test(title);
}

export function cleanTitle(title: string): string {
  return title
    .replace(/\(Official\s*(Music\s*)?Video\)/gi, '')
    .replace(/\[Official\s*(Music\s*)?Video\]/gi, '')
    .replace(/\(Official\s*Audio\)/gi, '')
    .replace(/\[Official\s*Audio\]/gi, '')
    .replace(/\(Lyrics?\)/gi, '')
    .replace(/\[Lyrics?\]/gi, '')
    .replace(/\(Visualizer\)/gi, '')
    .replace(/\[Visualizer\]/gi, '')
    .replace(/\(Audio\)/gi, '')
    .replace(/\[Audio\]/gi, '')
    .replace(/\|.*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function parseDurationSecs(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return parseInt(m[1] || '0') * 3600 + parseInt(m[2] || '0') * 60 + parseInt(m[3] || '0');
}

export function formatDuration(secs: number): string {
  if (!secs) return '0:00';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function parseDuration(iso: string): string {
  return formatDuration(parseDurationSecs(iso));
}

async function searchViaYouTubeAPI(query: string): Promise<Track[]> {
  const q = encodeURIComponent(query + ' official audio');
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=30&type=video&videoCategoryId=10&q=${q}&key=${YOUTUBE_API_KEY}`,
    { signal: AbortSignal.timeout(8000) }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'quota');
  if (!data.items?.length) return [];
  const ids = data.items.map((i: any) => i.id.videoId).join(',');
  const d2 = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet&id=${ids}&key=${YOUTUBE_API_KEY}`,
    { signal: AbortSignal.timeout(8000) }
  );
  const details = await d2.json();
  if (details.error) throw new Error(details.error.message);
  return (details.items || [])
    .map((item: any) => {
      const secs = parseDurationSecs(item.contentDetails.duration);
      return { id: item.id, title: cleanTitle(item.snippet.title), artist: item.snippet.channelTitle.replace(/ - Topic$/i, '').replace(/VEVO$/i, ''), thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || '', duration: formatDuration(secs), durationSecs: secs };
    })
    .filter((t: Track) => isSong(t.durationSecs, t.title))
    .slice(0, 20);
}

async function searchViaInvidious(query: string): Promise<Track[]> {
  const q = encodeURIComponent(query + ' official audio');
  for (const host of INVIDIOUS) {
    try {
      const res = await fetch(
        `${host}/api/v1/search?q=${q}&type=video&fields=videoId,title,author,lengthSeconds,videoThumbnails`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data)) continue;
      return data
        .filter((v: any) => isSong(v.lengthSeconds, v.title))
        .map((v: any) => ({
          id: v.videoId,
          title: cleanTitle(v.title),
          artist: (v.author || '').replace(/ - Topic$/i, '').replace(/VEVO$/i, ''),
          thumbnail: v.videoThumbnails?.find((t: any) => t.quality === 'medium')?.url || v.videoThumbnails?.[0]?.url || '',
          duration: formatDuration(v.lengthSeconds),
          durationSecs: v.lengthSeconds,
        }))
        .slice(0, 20);
    } catch { /* try next */ }
  }
  throw new Error('All search sources failed');
}

async function trendingViaYouTubeAPI(): Promise<Track[]> {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&videoCategoryId=10&maxResults=40&regionCode=US&key=${YOUTUBE_API_KEY}`,
    { signal: AbortSignal.timeout(8000) }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return (data.items || [])
    .map((item: any) => {
      const secs = parseDurationSecs(item.contentDetails.duration);
      return { id: item.id, title: cleanTitle(item.snippet.title), artist: item.snippet.channelTitle.replace(/ - Topic$/i, '').replace(/VEVO$/i, ''), thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || '', duration: formatDuration(secs), durationSecs: secs };
    })
    .filter((t: Track) => isSong(t.durationSecs, t.title))
    .slice(0, 24);
}

async function trendingViaInvidious(): Promise<Track[]> {
  for (const host of INVIDIOUS) {
    try {
      const res = await fetch(`${host}/api/v1/trending?type=Music&fields=videoId,title,author,lengthSeconds,videoThumbnails`, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data)) continue;
      return data
        .filter((v: any) => isSong(v.lengthSeconds, v.title))
        .map((v: any) => ({
          id: v.videoId,
          title: cleanTitle(v.title),
          artist: (v.author || '').replace(/ - Topic$/i, '').replace(/VEVO$/i, ''),
          thumbnail: v.videoThumbnails?.find((t: any) => t.quality === 'medium')?.url || v.videoThumbnails?.[0]?.url || '',
          duration: formatDuration(v.lengthSeconds),
          durationSecs: v.lengthSeconds,
        }))
        .slice(0, 24);
    } catch { /* try next */ }
  }
  return [];
}

export async function searchYouTube(query: string): Promise<Track[]> {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  try {
    return await searchViaYouTubeAPI(q);
  } catch {
    return await searchViaInvidious(q);
  }
}

export async function getTrendingMusic(): Promise<Track[]> {
  try {
    return await trendingViaYouTubeAPI();
  } catch {
    return await trendingViaInvidious();
  }
}
