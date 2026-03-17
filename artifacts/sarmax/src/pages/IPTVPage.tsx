import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, X, WifiOff, Maximize, Volume2, VolumeX,
  ChevronLeft, Tv2, Radio, RotateCcw, Signal,
  Wifi, ChevronRight, Home, AlertCircle, RefreshCw,
  Star, Newspaper, Trophy, LayoutGrid
} from 'lucide-react';
import Hls from 'hls.js';
import { loadChannels, Channel } from '@/lib/iptv';
import sarmaxLogo from '@/assets/sarmax-logo.png';

const FAVS_KEY = 'sarmax_iptv_favs';
function getFavs(): Set<string> { try { return new Set(JSON.parse(localStorage.getItem(FAVS_KEY) || '[]')); } catch { return new Set(); } }
function saveFavs(s: Set<string>) { try { localStorage.setItem(FAVS_KEY, JSON.stringify([...s])); } catch {} }

type Tab = 'all' | 'sports' | 'news' | 'favs';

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

function HLSPlayer({ channel }: { channel: Channel | null }) {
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

  const toggleFs = () => {
    const el = videoRef.current?.closest('.iptv-player-root') as HTMLElement | null;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  if (!channel) {
    return (
      <div className="iptv-player-root w-full h-full flex flex-col items-center justify-center gap-8 select-none"
        style={{ background: 'radial-gradient(ellipse at 60% 40%, hsl(220 30% 9%) 0%, hsl(220 22% 5%) 100%)' }}>
        <div className="relative">
          <div className="absolute inset-0 -m-8 rounded-full border border-white/4 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute inset-0 -m-16 rounded-full border border-white/3 animate-ping" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }} />
          <div className="w-24 h-24 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Tv2 className="w-10 h-10 text-white/30" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-card flex items-center justify-center border border-border">
            <Radio className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="font-display font-bold text-2xl text-foreground/90">Select a Channel</p>
          <p className="text-muted-foreground text-sm max-w-xs">Choose from worldwide sports and news channels broadcasting live</p>
        </div>
        <div className="grid grid-cols-3 gap-3 opacity-30">
          {['⚽','🏀','🎾','🏈','🏒','🏊'].map(e => (
            <div key={e} className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>{e}</div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="iptv-player-root relative w-full h-full bg-black overflow-hidden"
      onMouseMove={showCtrl} onMouseLeave={() => setShowControls(false)} onMouseEnter={showCtrl} onTouchStart={showCtrl}>
      <video ref={videoRef} className="w-full h-full object-contain" autoPlay playsInline muted={muted}
        onPlay={() => { clearLoadTimeout(); setStatus('playing'); }}
        onWaiting={() => { if (status === 'playing') setStatus('loading'); }}
        onCanPlay={() => setStatus('playing')}
        onError={() => { clearLoadTimeout(); setStatus('error'); }} />

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 pointer-events-none"
          style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border-2 border-white/10 border-t-white/60 animate-spin" />
            <Signal className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-white/60" />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-sm">Connecting…</p>
            <p className="text-white/40 text-xs mt-1 max-w-[200px] truncate">{channel.name}</p>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4"
          style={{ background: 'rgba(0,0,0,0.85)' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <WifiOff className="w-7 h-7 text-red-400/70" />
          </div>
          <div className="text-center px-4">
            <p className="text-white font-semibold text-sm mb-1">Stream Unavailable</p>
            <p className="text-white/40 text-xs max-w-[240px] leading-relaxed">This channel is currently offline. Try another.</p>
          </div>
          <button onClick={() => load(channel)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white active:scale-95 transition-all"
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </button>
          <p className="text-white/20 text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Pick another from the list</p>
        </div>
      )}

      <div className={`absolute inset-0 flex flex-col justify-between transition-opacity duration-300 pointer-events-none ${showControls ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.55) 0%,transparent 28%,transparent 65%,rgba(0,0,0,0.7) 100%)' }}>
        <div className="flex items-center gap-3 p-4 pointer-events-auto">
          <ChannelLogo src={channel.logo} name={channel.name} size="sm" />
          <div>
            <p className="text-white font-semibold text-sm">{channel.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              {status === 'playing' && (
                <span className="flex items-center gap-1.5 text-[10px] font-bold" style={{ color: '#4ade80' }}>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />LIVE
                </span>
              )}
              {channel.quality && <span className="text-[10px] text-white/40">{channel.quality}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between p-4 pointer-events-auto">
          <div className="flex items-center gap-2">
            <button onClick={() => setMuted(m => !m)}
              className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
              {muted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
            <button onClick={() => load(channel)}
              className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <RotateCcw className="w-4 h-4 text-white" />
            </button>
          </div>
          <button onClick={toggleFs}
            className="p-2.5 rounded-xl transition-colors active:scale-95 hover:bg-white/15 touch-manipulation"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Maximize className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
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
      className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all duration-200 relative overflow-hidden touch-manipulation active:scale-[0.98] cursor-pointer select-none"
      style={{
        background: isActive
          ? 'linear-gradient(135deg,rgba(255,200,50,0.12) 0%,rgba(255,150,30,0.07) 50%,rgba(100,200,255,0.05) 100%)'
          : 'rgba(255,255,255,0.02)',
        border: isActive ? '1px solid rgba(255,190,40,0.25)' : '1px solid rgba(255,255,255,0.04)',
        backdropFilter: 'blur(8px)',
      }}>
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: 'rgba(255,255,255,0.03)' }} />
      <ChannelLogo src={channel.logo} name={channel.name} size="sm" />
      <div className="flex-1 min-w-0 relative z-10">
        <p className={`text-[13px] font-medium truncate leading-snug transition-colors ${isActive ? 'text-white' : 'text-white/60 group-hover:text-white/85'}`}>
          {channel.name}
        </p>
        {channel.group && <p className="text-[10px] text-white/20 truncate mt-0.5">{channel.group}</p>}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0 relative z-10">
        <span
          onClick={onFav}
          role="button" tabIndex={0}
          onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') onFav(e as unknown as React.MouseEvent); }}
          className="p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all touch-manipulation"
          style={{ color: isFav ? '#facc15' : 'rgba(255,255,255,0.3)' }}>
          <Star className="w-3 h-3" fill={isFav ? '#facc15' : 'none'} />
        </span>
        {isActive && (
          <span className="flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full opacity-60" style={{ background: '#facc15' }} />
            <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#fbbf24' }} />
          </span>
        )}
      </div>
    </div>
  );
}

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'all', label: 'All', icon: <LayoutGrid className="w-3 h-3" /> },
  { id: 'sports', label: 'Sports', icon: <Trophy className="w-3 h-3" /> },
  { id: 'news', label: 'News', icon: <Newspaper className="w-3 h-3" /> },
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
  const [collapsed, setCollapsed] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [favs, setFavs] = useState<Set<string>>(() => getFavs());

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

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: 'hsl(220 22% 5%)' }}>
      <nav className="flex-shrink-0 h-14 border-b border-white/6 flex items-center justify-between px-3 md:px-5 z-30 gap-3"
        style={{ background: 'rgba(8,10,18,0.92)', backdropFilter: 'blur(24px)' }}>
        <div className="flex items-center gap-2.5 flex-shrink-0">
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
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30 pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search channels…"
            className="w-full h-9 pl-9 pr-8 text-sm rounded-full text-white placeholder:text-white/30 outline-none transition-all"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)' }}
            onFocus={e => { e.target.style.borderColor = 'rgba(250,200,50,0.35)'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}
            onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.09)'; e.target.style.background = 'rgba(255,255,255,0.06)'; }} />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors touch-manipulation p-1">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <Link to="/" className="p-2 rounded-lg transition-colors text-white/40 hover:text-white/70 hover:bg-white/5 touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center">
            <Home className="w-4 h-4" />
          </Link>
          <button onClick={() => setCollapsed(c => !c)}
            className="p-2 rounded-lg transition-all text-white/40 hover:text-white/70 hover:bg-white/5 touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center">
            <ChevronLeft className={`w-4 h-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </nav>

      <div className="flex-1 flex overflow-hidden">
        <aside className="flex-shrink-0 flex flex-col overflow-hidden transition-all duration-300 ease-out relative"
          style={{
            width: collapsed ? 0 : 272,
            background: 'linear-gradient(180deg, rgba(14,18,30,0.85) 0%, rgba(10,13,22,0.92) 100%)',
            backdropFilter: 'blur(32px)',
            borderRight: '1px solid rgba(255,255,255,0.07)',
            boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
          }}>

          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-20 -left-10 w-48 h-48 rounded-full opacity-[0.04]"
              style={{ background: 'radial-gradient(circle, rgba(100,150,255,1), transparent 70%)' }} />
            <div className="absolute top-1/3 -right-10 w-32 h-32 rounded-full opacity-[0.03]"
              style={{ background: 'radial-gradient(circle, rgba(250,200,50,1), transparent 70%)' }} />
            <div className="absolute bottom-20 left-0 w-40 h-40 rounded-full opacity-[0.03]"
              style={{ background: 'radial-gradient(circle, rgba(100,220,180,1), transparent 70%)' }} />
          </div>

          <div className="relative z-10 flex-shrink-0 px-3 pt-3 pb-2">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Live Channels</span>
                {!loading && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(250,200,50,0.12)', color: '#facc15' }}>
                    {filtered.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {lastRefresh && !loading && (
                  <span className="text-[9px] text-white/20">{lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
                <button onClick={runLoad} disabled={loading} title="Refresh"
                  className="p-1.5 rounded-lg text-white/25 hover:text-white/60 disabled:opacity-40 touch-manipulation transition-colors">
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-all duration-200 touch-manipulation"
                  style={{
                    background: tab === t.id ? 'rgba(255,255,255,0.10)' : 'transparent',
                    color: tab === t.id ? '#facc15' : 'rgba(255,255,255,0.35)',
                    boxShadow: tab === t.id ? 'inset 0 1px 0 rgba(255,255,255,0.08)' : 'none',
                  }}>
                  {t.icon}
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex-1 overflow-y-auto px-2 pb-2 space-y-0.5 channel-scroll">
            {loading && (
              <div className="flex flex-col items-center gap-3 py-16 px-4">
                <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'rgba(250,200,50,0.2)', borderTopColor: '#facc15' }} />
                <p className="text-[11px] text-white/35 text-center">Loading channels…</p>
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="text-center py-12 px-4">
                <p className="text-[12px] text-white/25">
                  {tab === 'favs' ? 'No favourites yet — star a channel!' : 'No channels found'}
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
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative overflow-hidden">
            <HLSPlayer channel={selected} />
          </div>

          {selected && (
            <div className="flex-shrink-0 border-t border-white/6 px-4 py-3 flex items-center gap-3 md:gap-4"
              style={{ background: 'rgba(8,10,18,0.92)', backdropFilter: 'blur(16px)' }}>
              <ChannelLogo src={selected.logo} name={selected.name} size="md" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                  <h2 className="font-display font-bold text-sm text-white truncate">{selected.name}</h2>
                  <span className="flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80' }}>
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />LIVE
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-white/30">
                  <span className="flex items-center gap-1"><Wifi className="w-3 h-3" /> {selected.group}</span>
                  {selected.quality && <span>{selected.quality}</span>}
                </div>
              </div>
              <div className="hidden md:flex items-center gap-2">
                {channels.filter(c => c.url !== selected.url).slice(0, 3).map(ch => (
                  <button key={ch.url} onClick={() => setSelected(ch)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all text-[11px] text-white/40 hover:text-white/70 active:scale-95 touch-manipulation"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <ChannelLogo src={ch.logo} name={ch.name} size="sm" />
                    <span className="truncate max-w-[64px]">{ch.name}</span>
                    <ChevronRight className="w-3 h-3 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
