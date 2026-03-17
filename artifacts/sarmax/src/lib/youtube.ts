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
const NON_SONG_KEYWORDS = /full album|full concert|full movie|documentary|interview|podcast|episode|playlist|compilation|karaoke|tutorial|how to|react to|reaction/i;

function isSong(track: YouTubeSearchResult): boolean {
  if (track.durationSecs > SONG_MAX_SECS) return false;
  if (track.durationSecs < 60) return false;
  if (NON_SONG_KEYWORDS.test(track.title)) return false;
  return true;
}

export async function searchYouTube(query: string): Promise<Track[]> {
  const safeQuery = query.trim().slice(0, 100);
  if (!safeQuery) return [];
  const searchQuery = encodeURIComponent(safeQuery + ' official audio');
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=30&type=video&videoCategoryId=10&q=${searchQuery}&key=${YOUTUBE_API_KEY}`
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'YouTube API error');
  if (!data.items || data.items.length === 0) return [];
  const videoIds = data.items.map((item: any) => item.id.videoId).join(',');
  const detailsRes = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet&id=${videoIds}&key=${YOUTUBE_API_KEY}`
  );
  const detailsData = await detailsRes.json();
  if (detailsData.error) throw new Error(detailsData.error.message || 'YouTube API error');
  return (detailsData.items || [])
    .map((item: any) => {
      const durationSecs = parseDurationSecs(item.contentDetails.duration);
      return {
        id: item.id,
        title: cleanTitle(item.snippet.title),
        artist: item.snippet.channelTitle.replace(/ - Topic$/, '').replace(/VEVO$/i, ''),
        thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        duration: formatDuration(durationSecs),
        durationSecs,
      };
    })
    .filter(isSong)
    .slice(0, 20);
}

export async function getTrendingMusic(): Promise<Track[]> {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&videoCategoryId=10&maxResults=40&regionCode=US&key=${YOUTUBE_API_KEY}`
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'YouTube API error');
  return (data.items || [])
    .map((item: any) => {
      const durationSecs = parseDurationSecs(item.contentDetails.duration);
      return {
        id: item.id,
        title: cleanTitle(item.snippet.title),
        artist: item.snippet.channelTitle.replace(/ - Topic$/, '').replace(/VEVO$/i, ''),
        thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
        duration: formatDuration(durationSecs),
        durationSecs,
      };
    })
    .filter(isSong)
    .slice(0, 24);
}

function cleanTitle(title: string): string {
  return title
    .replace(/\(Official\s*(Music\s*)?Video\)/gi, '')
    .replace(/\[Official\s*(Music\s*)?Video\]/gi, '')
    .replace(/\(Official\s*Audio\)/gi, '')
    .replace(/\[Official\s*Audio\]/gi, '')
    .replace(/\(Lyrics?\)/gi, '')
    .replace(/\[Lyrics?\]/gi, '')
    .replace(/\(Visualizer\)/gi, '')
    .replace(/\[Visualizer\]/gi, '')
    .replace(/\(Official\s*Lyric\s*Video\)/gi, '')
    .replace(/\[Official\s*Lyric\s*Video\]/gi, '')
    .replace(/\(Audio\)/gi, '')
    .replace(/\[Audio\]/gi, '')
    .replace(/\|.*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function parseDurationSecs(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const h = parseInt(match[1] || '0');
  const m = parseInt(match[2] || '0');
  const s = parseInt(match[3] || '0');
  return h * 3600 + m * 60 + s;
}

function formatDuration(secs: number): string {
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
