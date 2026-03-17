import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, X, WifiOff, Maximize, Minimize, Volume2, VolumeX,
  ChevronLeft, Tv2, Radio, RotateCcw, Signal,
  Wifi, ChevronRight, Home, RefreshCw,
  Star, Newspaper, Trophy, LayoutGrid, Calendar, Info
} from 'lucide-react';
import Hls from 'hls.js';
import { loadChannels, Channel } from '@/lib/iptv';
import sarmaxLogo from '@/assets/sarmax-logo.png';

const FAVS_KEY = 'sarmax_iptv_favs';
function getFavs(): Set<string> { try { return new Set(JSON.parse(localStorage.getItem(FAVS_KEY) || '[]')); } catch { return new Set(); } }
function saveFavs(s: Set<string>) { try { localStorage.setItem(FAVS_KEY, JSON.stringify([...s])); } catch {} }

type Tab = 'all' | 'sports' | 'news' | 'matches' | 'favs';

interface FootballMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeBadge: string;
  awayBadge: string;
  date: string;
  time: string;
  league: string;
  leagueBadge: string;
}

const LEAGUES = [
  { id: '4328', name: 'Premier League' },
  { id: '4335', name: 'La Liga' },
  { id: '4331', name: 'Bundesliga' },
  { id: '4334', name: 'Ligue 1' },
  { id: '4332', name: 'Serie A' },
  { id: '4480', name: 'Champions League' },
];

async function fetchFootballMatches(): Promise<FootballMatch[]> {
  const all: FootballMatch[] = [];
  await Promise.allSettled(
    LEAGUES.map(async (league) => {
      try {
        const res = await fetch(
          `https://www.thesportsdb.com/api/v1/json/3/eventsnextleague.php?id=${league.id}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const data = await res.json();
        if (!data.events) return;
        for (const ev of data.events.slice(0, 4)) {
          all.push({
            id: ev.idEvent,
            homeTeam: ev.strHomeTeam,
            awayTeam: ev.strAwayTeam,
            homeBadge: ev.strHomeTeamBadge || '',
            awayBadge: ev.strAwayTeamBadge || '',
            date: ev.dateEvent || '',
            time: ev.strTime || '',
            league: league.name,
            leagueBadge: ev.strLeagueBadge || '',
          });
        }
      } catch { /* skip failed league */ }
    })
  );
  return all.sort((a, b) => {
    const da = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
    const db = new Date(`${b.date}T${b.time || '00:00'}`).getTime();
    return da - db;
  });
}

function TeamBadge({ src, name, size = 32 }: { src: string; name: string; size?: number }) {
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(true), [src]);
  const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  if (src && ok) {
    return <img src={src} alt={name} width={size} height={size} className="object-contain" style={{ width: size, height: size }} onError={() => setOk(false)} />;
  }
  return (
    <div className="rounded-full flex items-center justify-center text-[10px] font-bold text-white/50"
      style={{ width: size, height: size, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
      {initials || '?'}
    </div>
  );
}

function FootballMatches({ channels, onSelectChannel }: { channels: Channel[]; onSelectChannel: (ch: Channel) => void }) {
  const [matches, setMatches] = useState<FootballMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeague, setSelectedLeague] = useState<string | null>(null);

  useEffect(() => {
    fetchFootballMatches().then(m => { setMatches(m); setLoading(false); });
  }, []);

  const filtered = selectedLeague ? matches.filter(m => m.league === selectedLeague) : matches;

  const findChannel = (match: FootballMatch) => {
    const terms = [match.homeTeam, match.awayTeam, match.league, 'bein', 'beIN', 'espn', 'sky sports', 'DAZN', 'TNT Sports']
      .map(t => t.toLowerCase());
    const found = channels.find(ch => {
      const n = ch.name.toLowerCase();
      return terms.some(t => n.includes(t));
    });
    return found || channels.find(ch => ch.group.toLowerCase().includes('sport')) || null;
  };

  const formatDate = (dateStr: string, timeStr: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(`${dateStr}T${timeStr || '00:00'}:00Z`);
      return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) +
        (timeStr ? ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
    } catch { return dateStr; }
  };

  const leagueNames = [...new Set(matches.map(m => m.league))];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
        <p className="text-[11px] text-white/30">Fetching fixtures…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0 overflow-hidden">
      <div className="flex gap-1 px-1 mb-2 overflow-x-auto scrollbar-none pb-1">
        <button onClick={() => setSelectedLeague(null)}
          className="flex-shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all touch-manipulation"
          style={{ background: !selectedLeague ? 'rgba(250,200,50,0.15)' : 'rgba(255,255,255,0.05)', color: !selectedLeague ? '#facc15' : 'rgba(255,255,255,0.4)', border: !selectedLeague ? '1px solid rgba(250,200,50,0.3)' : '1px solid rgba(255,255,255,0.08)' }}>
          All
        </button>
        {leagueNames.map(l => (
          <button key={l} onClick={() => setSelectedLeague(l === selectedLeague ? null : l)}
            className="flex-shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all touch-manipulation"
            style={{ background: selectedLeague === l ? 'rgba(250,200,50,0.15)' : 'rgba(255,255,255,0.05)', color: selectedLeague === l ? '#facc15' : 'rgba(255,255,255,0.4)', border: selectedLeague === l ? '1px solid rgba(250,200,50,0.3)' : '1px solid rgba(255,255,255,0.08)' }}>
            {l.replace('Premier League', 'EPL').replace('Champions League', 'UCL').replace('Bundesliga', 'BL').replace('Ligue 1', 'L1').replace('Serie A', 'SA').replace('La Liga', 'Liga')}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-10">
          <p className="text-[11px] text-white/25">No fixtures found</p>
        </div>
      )}

      <div className="space-y-1.5">
        {filtered.map(match => {
          const ch = findChannel(match);
          return (
            <div key={match.id} className="rounded-2xl overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="px-3 py-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'rgba(250,200,50,0.7)' }}>{match.league}</span>
                  <span className="text-[9px] text-white/25">{formatDate(match.date, match.time)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <TeamBadge src={match.homeBadge} name={match.homeTeam} size={28} />
                    <p className="text-[10px] text-white/70 text-center font-medium leading-tight">{match.homeTeam}</p>
                  </div>
                  <div className="flex flex-col items-center gap-0.5 flex-shrink-0">
                    <span className="text-[11px] font-black text-white/30">VS</span>
                    {match.time && <span className="text-[9px] text-white/20">{match.time}</span>}
                  </div>
                  <div className="flex-1 flex flex-col items-center gap-1">
                    <TeamBadge src={match.awayBadge} name={match.awayTeam} size={28} />
                    <p className="text-[10px] text-white/70 text-center font-medium leading-tight">{match.awayTeam}</p>
                  </div>
                </div>
              </div>
              {ch && (
                <button onClick={() => onSelectChannel(ch)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 touch-manipulation transition-colors"
                  style={{ background: 'rgba(250,200,50,0.06)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <span className="text-[10px] font-semibold" style={{ color: 'rgba(250,200,50,0.8)' }}>Watch on {ch.name}</span>
                  <ChevronRight className="w-3 h-3" style={{ color: 'rgba(250,200,50,0.6)' }} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChannelLogo({ src, name, size = 'md' }: { src: string; name: string; size?: 'sm' | 'md' | 'lg' }) {
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(true), [src]);
  const dims = size === 'sm' ? 'w-8 h-8' : size === 'md' ? 'w-10 h-10' : 'w-14 h-14';
  const textSize = size === 'sm' ? 'text-[9px]' : 'text-[11px]';
  const initials = name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  if (src && ok) {
    return (
      <img src={src} alt={name}
        className={`${dims} object-contain rounded-xl flex-shrink-0`}
        style={{ background: 'rgba(255,255,255,0.05)' }}
        onError={() => setOk(false)} loading="lazy" />
    );
  }
  return (
    <div className={`${dims} flex-shrink-0 rounded-xl flex items-center justify-center font-bold ${textSize} text-white/50`}
      style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))', border: '1px solid rgba(255,255,255,0.07)' }}>
      {initials || '?'}
    </div>
  );
}

const LOAD_TIMEOUT_MS = 20000;

function HLSPlayer({ channel, onFullscreen, isFullscreen }: { channel: Channel | null; onFullscreen: () => void; isFullscreen: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const [muted, setMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLoadTimeout = () => { if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null; } };

  const load = useCallback((ch: Channel) => {
    const video = videoRef.current;
    if (!video) return;
    setStatus('loading');
    clearLoadTimeout();
    hlsRef.current?.destroy();
    hlsRef.current = null;
    video.src = '';
    video.load();

    timeoutRef.current = setTimeout(() => { setStatus('error'); hlsRef.current?.destroy(); }, LOAD_TIMEOUT_MS);

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30, manifestLoadingTimeOut: 10000, levelLoadingTimeOut: 10000, fragLoadingTimeOut: 15000 });
      hlsRef.current = hls;
      hls.loadSource(ch.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { clearLoadTimeout(); video.play().catch(() => {}); setStatus('playing'); });
      hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) { clearLoadTimeout(); setStatus('error'); hls.destroy(); } });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = ch.url;
      video.onloadedmetadata = () => { clearLoadTimeout(); video.play().catch(() => {}); setStatus('playing'); };
      video.onerror = () => { clearLoadTimeout(); setStatus('error'); };
    } else {
      clearLoadTimeout(); setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (channel) load(channel);
    return () => { clearLoadTimeout(); hlsRef.current?.destroy(); };
  }, [channel, load]);

  const showCtrl = () => {
    setShowControls(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setShowControls(false), 3500);
  };

  if (!channel) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-6 select-none"
        style={{ background: 'radial-gradient(ellipse at 60% 40%, hsl(220 30% 9%) 0%, hsl(220 22% 5%) 100%)' }}>
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Tv2 className="w-9 h-9 text-white/20" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-card flex items-center justify-center border border-border">
            <Radio className="w-2.5 h-2.5 text-muted-foreground" />
          </div>
        </div>
        <div className="text-center space-y-1.5">
          <p className="font-display font-bold text-xl text-foreground/90">Pick a Channel</p>
          <p className="text-muted-foreground text-xs max-w-xs">Tap any channel from the list to start streaming</p>
        </div>
        <div className="grid grid-cols-3 gap-2 opacity-25">
          {['⚽','🏀','🎾','🏈','🏒','🏊'].map(e => (
            <div key={e} className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>{e}</div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black overflow-hidden"
      onMouseMove={showCtrl} onMouseLeave={() => setShowControls(false)} onMouseEnter={showCtrl} onTouchStart={showCtrl}>
      <video ref={videoRef} className="w-full h-full object-contain" autoPlay playsInline muted={muted}
        onPlay={() => { clearLoadTimeout(); setStatus('playing'); }}
        onWaiting={() => { if (status === 'playing') setStatus('loading'); }}
        onCanPlay={() => setStatus('playing')}
        onError={() => { clearLoadTimeout(); setStatus('error'); }} />

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
            <Signal className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
          </div>
          <p className="text-white text-sm font-semibold">Connecting…</p>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4"
          style={{ background: 'rgba(0,0,0,0.85)' }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <WifiOff className="w-6 h-6 text-red-400/70" />
          </div>
          <div className="text-center px-4">
            <p className="text-white font-semibold text-sm mb-1">Stream Unavailable</p>
            <p className="text-white/40 text-xs max-w-[220px]">This channel is offline or CORS-blocked. Try the guaranteed channels (Al Jazeera, France 24, DW) at the top.</p>
          </div>
          <button onClick={() => load(channel)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white active:scale-95 transition-all touch-manipulation"
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 pointer-events-none ${showControls ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.55) 0%,transparent 28%,transparent 65%,rgba(0,0,0,0.7) 100%)' }}>
        <div className="flex items-center gap-3 p-3 pointer-events-auto">
          <ChannelLogo src={channel.logo} name={channel.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{channel.name}</p>
            {status === 'playing' && (
              <span className="flex items-center gap-1.5 text-[10px] font-bold" style={{ color: '#4ade80' }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />LIVE
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between p-3 pointer-events-auto">
          <div className="flex items-center gap-2">
            <button onClick={() => setMuted(m => !m)}
              className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)' }}>
              {muted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
            <button onClick={() => load(channel)}
              className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <RotateCcw className="w-4 h-4 text-white" />
            </button>
          </div>
          <button onClick={onFullscreen}
            className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.12)' }}>
            {isFullscreen ? <Minimize className="w-4 h-4 text-white" /> : <Maximize className="w-4 h-4 text-white" />}
          </button>
        </div>
      </div>

      {!showControls && status === 'playing' && (
        <button onClick={onFullscreen}
          className="absolute bottom-3 right-3 p-2 rounded-xl touch-manipulation transition-opacity opacity-30 hover:opacity-80"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.15)' }}>
          {isFullscreen ? <Minimize className="w-4 h-4 text-white" /> : <Maximize className="w-4 h-4 text-white" />}
        </button>
      )}
    </div>
  );
}

function ChannelItem({ channel, isActive, isFav, onFav, onClick }: {
  channel: Channel; isActive: boolean; isFav: boolean;
  onFav: (e: React.MouseEvent) => void; onClick: () => void;
}) {
  return (
    <div role="button" tabIndex={0} onClick={onClick}
      onKeyDown={e => e.key === 'Enter' && onClick()}
      className="group w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all duration-150 relative overflow-hidden touch-manipulation active:scale-[0.98] cursor-pointer select-none"
      style={{
        background: isActive ? 'rgba(250,200,50,0.10)' : 'rgba(255,255,255,0.02)',
        border: isActive ? '1px solid rgba(250,190,40,0.22)' : '1px solid rgba(255,255,255,0.04)',
      }}>
      <ChannelLogo src={channel.logo} name={channel.name} size="sm" />
      <div className="flex-1 min-w-0">
        <p className={`text-[12px] font-medium truncate leading-snug ${isActive ? 'text-white' : 'text-white/60 group-hover:text-white/80'}`}>
          {channel.name}
        </p>
        {channel.group && <p className="text-[9px] text-white/20 truncate">{channel.group}</p>}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <span onClick={onFav} role="button" tabIndex={0}
          onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') onFav(e as unknown as React.MouseEvent); }}
          className="p-1 rounded opacity-0 group-hover:opacity-100 transition-all touch-manipulation"
          style={{ color: isFav ? '#facc15' : 'rgba(255,255,255,0.3)' }}>
          <Star className="w-3 h-3" fill={isFav ? '#facc15' : 'none'} />
        </span>
        {isActive && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#facc15' }} />}
      </div>
    </div>
  );
}

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'all', label: 'All', icon: <LayoutGrid className="w-3 h-3" /> },
  { id: 'sports', label: 'Sports', icon: <Trophy className="w-3 h-3" /> },
  { id: 'news', label: 'News', icon: <Newspaper className="w-3 h-3" /> },
  { id: 'matches', label: 'Fixtures', icon: <Calendar className="w-3 h-3" /> },
  { id: 'favs', label: 'Favs', icon: <Star className="w-3 h-3" /> },
];

const REFRESH_INTERVAL_MS = 60 * 60 * 1000;

export default function IPTVPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [filtered, setFiltered] = useState<Channel[]>([]);
  const [selected, setSelected] = useState<Channel | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<Tab>('all');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [favs, setFavs] = useState<Set<string>>(() => getFavs());
  const playerRootRef = useRef<HTMLDivElement>(null);

  const toggleFav = useCallback((url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavs(prev => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url); else next.add(url);
      saveFavs(next);
      return next;
    });
  }, []);

  const runLoad = useCallback(async () => {
    setLoading(true);
    try {
      const chs = await loadChannels();
      setChannels(chs);
      setLastRefresh(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runLoad();
    const interval = setInterval(runLoad, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [runLoad]);

  useEffect(() => {
    const q = search.trim().toLowerCase();
    let base = channels;
    if (tab === 'sports') base = channels.filter(c => c.group.toLowerCase().includes('sport'));
    else if (tab === 'news') base = channels.filter(c => c.group.toLowerCase().includes('news'));
    else if (tab === 'favs') base = channels.filter(c => favs.has(c.url));
    if (!q) { setFiltered(base); return; }
    setFiltered(base.filter(c => c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)));
  }, [search, channels, tab, favs]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = playerRootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'hsl(220 22% 5%)' }}>
      <nav className="flex-shrink-0 h-13 border-b border-white/6 flex items-center justify-between px-3 md:px-4 z-30 gap-3"
        style={{ height: 52, background: 'rgba(6,8,16,0.95)', backdropFilter: 'blur(24px)' }}>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity touch-manipulation">
            <img src={sarmaxLogo} alt="Sarmax" className="h-7 w-7" />
            <span className="font-display font-bold text-sm text-white tracking-tight hidden sm:block">SARMAX</span>
          </Link>
          <div className="w-px h-4 bg-white/10 hidden sm:block" />
          <div className="hidden sm:flex items-center gap-1.5 text-[13px] font-bold" style={{ color: 'hsl(45 95% 60%)' }}>
            <Tv2 className="w-4 h-4" /><span>Live TV</span>
          </div>
        </div>

        <div className="flex-1 max-w-xs relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30 pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search channels…"
            className="w-full h-9 pl-9 pr-8 text-sm rounded-full text-white placeholder:text-white/30 outline-none"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }} />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 touch-manipulation p-1">
              <X className="w-3.5 h-3.5 text-white/30" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <Link to="/" className="p-2 rounded-lg text-white/40 hover:text-white/70 touch-manipulation min-w-[40px] min-h-[40px] flex items-center justify-center">
            <Home className="w-4 h-4" />
          </Link>
          <button onClick={() => setSidebarOpen(o => !o)}
            className="p-2 rounded-lg text-white/40 hover:text-white/70 touch-manipulation min-w-[40px] min-h-[40px] flex items-center justify-center">
            <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${sidebarOpen ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </nav>

      <div className="flex-1 relative overflow-hidden">
        <div ref={playerRootRef} className="absolute inset-0">
          <HLSPlayer channel={selected} onFullscreen={toggleFullscreen} isFullscreen={isFullscreen} />
        </div>

        <aside
          className="absolute left-0 top-0 bottom-0 z-20 flex flex-col transition-all duration-300 ease-out overflow-hidden"
          style={{
            width: sidebarOpen ? 252 : 0,
            backdropFilter: sidebarOpen ? 'blur(28px) saturate(1.4)' : 'none',
            WebkitBackdropFilter: sidebarOpen ? 'blur(28px) saturate(1.4)' : 'none',
            background: sidebarOpen ? 'rgba(6,9,18,0.60)' : 'transparent',
            borderRight: sidebarOpen ? '1px solid rgba(255,255,255,0.09)' : 'none',
            boxShadow: sidebarOpen ? '4px 0 32px rgba(0,0,0,0.5)' : 'none',
          }}>

          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -left-12 w-56 h-56 rounded-full opacity-[0.06]"
              style={{ background: 'radial-gradient(circle, rgba(120,160,255,1), transparent 70%)' }} />
            <div className="absolute top-1/2 -right-8 w-32 h-32 rounded-full opacity-[0.04]"
              style={{ background: 'radial-gradient(circle, rgba(250,200,50,1), transparent 70%)' }} />
            <div className="absolute bottom-16 left-0 w-40 h-40 rounded-full opacity-[0.04]"
              style={{ background: 'radial-gradient(circle, rgba(80,210,160,1), transparent 70%)' }} />
          </div>

          {sidebarOpen && (
            <>
              <div className="relative z-10 flex-shrink-0 px-3 pt-3 pb-1.5">
                <div className="flex items-center justify-between mb-2.5 px-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/25">Channels</span>
                    {!loading && tab !== 'matches' && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(250,200,50,0.12)', color: '#facc15' }}>
                        {filtered.length}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {lastRefresh && !loading && (
                      <span className="text-[9px] text-white/20">{lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                    <button onClick={runLoad} disabled={loading} title="Refresh"
                      className="p-1.5 rounded-lg text-white/25 hover:text-white/60 disabled:opacity-40 touch-manipulation">
                      <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="flex gap-0.5 p-0.5 rounded-xl overflow-x-auto scrollbar-none" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {TABS.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                      className="flex-shrink-0 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[9px] font-bold transition-all duration-200 touch-manipulation"
                      style={{
                        background: tab === t.id ? 'rgba(255,255,255,0.10)' : 'transparent',
                        color: tab === t.id ? '#facc15' : 'rgba(255,255,255,0.35)',
                      }}>
                      {t.icon}
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex-1 overflow-y-auto px-2 pb-2 space-y-1 channel-scroll">
                {tab === 'matches' ? (
                  <FootballMatches channels={channels} onSelectChannel={ch => { setSelected(ch); setTab('all'); }} />
                ) : (
                  <>
                    {loading && (
                      <div className="flex flex-col items-center gap-3 py-14 px-4">
                        <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(250,200,50,0.2)', borderTopColor: '#facc15' }} />
                        <p className="text-[11px] text-white/30 text-center">Loading channels…</p>
                      </div>
                    )}
                    {!loading && filtered.length === 0 && (
                      <div className="text-center py-10 px-4">
                        <p className="text-[11px] text-white/25">
                          {tab === 'favs' ? 'Star a channel to save it here' : 'No channels found'}
                        </p>
                      </div>
                    )}
                    {!loading && filtered.map(ch => (
                      <ChannelItem key={ch.id + ch.url} channel={ch}
                        isActive={selected?.url === ch.url}
                        isFav={favs.has(ch.url)}
                        onFav={e => toggleFav(ch.url, e)}
                        onClick={() => setSelected(ch)} />
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </aside>

        {selected && (
          <div className="absolute bottom-0 left-0 right-0 z-10 flex items-center gap-3 px-3 py-2.5"
            style={{
              background: 'rgba(6,8,16,0.72)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderTop: '1px solid rgba(255,255,255,0.07)',
              marginLeft: sidebarOpen ? 252 : 0,
              transition: 'margin-left 0.3s ease',
            }}>
            <ChannelLogo src={selected.logo} name={selected.name} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-bold text-sm text-white truncate">{selected.name}</h2>
                <span className="flex items-center gap-1.5 text-[9px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }}>
                  <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: '#4ade80' }} />LIVE
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white/30">
                <span className="flex items-center gap-1"><Wifi className="w-2.5 h-2.5" /> {selected.group}</span>
                {selected.quality && <span>{selected.quality}</span>}
              </div>
            </div>
            <div className="hidden md:flex items-center gap-1.5">
              {channels.filter(c => c.url !== selected.url && c.featured).slice(0, 3).map(ch => (
                <button key={ch.url} onClick={() => setSelected(ch)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] text-white/40 hover:text-white/70 active:scale-95 touch-manipulation"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <ChannelLogo src={ch.logo} name={ch.name} size="sm" />
                  <span className="truncate max-w-[56px]">{ch.name}</span>
                </button>
              ))}
            </div>
            <button onClick={toggleFullscreen}
              className="p-2.5 rounded-xl text-white/50 hover:text-white transition-colors active:scale-95 touch-manipulation min-w-[40px] min-h-[40px] flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        )}

        {!selected && !sidebarOpen && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none">
            <div className="pointer-events-auto">
              <button onClick={() => setSidebarOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white/70 hover:text-white transition-colors touch-manipulation"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <ChevronRight className="w-4 h-4" /> Open Channel List
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
