import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Home, TrendingUp, ListMusic, Mic2, FileText, ChevronLeft, Search, X, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, VolumeX, Music } from 'lucide-react';
import { PlayerProvider, usePlayer, Track } from '@/context/PlayerContext';
import { searchYouTube, getTrendingMusic } from '@/lib/youtube';
import { toast } from 'sonner';
import sarmaxLogo from '@/assets/sarmax-logo.png';

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function TrackCard({ track }: { track: Track }) {
  const { play, addToQueue, currentTrack, isPlaying, togglePlay } = usePlayer();
  const isActive = currentTrack?.id === track.id;
  const [queued, setQueued] = useState(false);

  const handleQueue = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(track);
    setQueued(true);
    setTimeout(() => setQueued(false), 1500);
    toast.success(`Added "${track.title}" to queue`);
  };

  return (
    <div
      className={`group relative rounded-xl cursor-pointer transition-all duration-200 p-2.5 border ${isActive ? 'bg-card border-primary/30' : 'bg-card/0 border-transparent hover:bg-card hover:border-border/50'}`}
      onClick={() => isActive ? togglePlay() : play(track)}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-secondary mb-2.5">
        <img src={track.thumbnail} alt={track.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />
        <div className="absolute inset-0 bg-background/0 group-hover:bg-background/25 transition-colors duration-200" />
        <button
          className={`absolute bottom-2 right-2 h-10 w-10 rounded-full bg-green-500 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'}`}
          onClick={e => { e.stopPropagation(); isActive ? togglePlay() : play(track); }}
        >
          {isActive && isPlaying
            ? <Pause className="h-4 w-4 text-black fill-current" />
            : <Play className="h-4 w-4 text-black ml-0.5 fill-current" />}
        </button>
      </div>
      <p className="text-[13px] font-semibold text-foreground leading-snug line-clamp-2 mb-0.5">{track.title}</p>
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-muted-foreground truncate">{track.artist}</p>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-muted-foreground/60 tabular-nums">{track.duration}</span>
          <button
            onClick={handleQueue}
            className={`opacity-0 group-hover:opacity-100 transition-all text-[10px] font-semibold px-1.5 py-0.5 rounded ${queued ? 'text-green-400' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {queued ? '✓' : '+'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SearchBar({ onSearch }: { onSearch: (q: string) => void }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const debounceRef = useCallback(() => {}, []);
  const timerRef = { current: 0 as any };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setValue(q);
    clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (q.trim().length >= 2) onSearch(q.trim());
    }, 450);
  };

  const clear = () => { setValue(''); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} className={`relative flex-1 max-w-md transition-all duration-200 ${focused ? 'max-w-lg' : ''}`}>
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors ${focused ? 'text-green-400' : 'text-muted-foreground'}`} />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search songs, artists..."
        className="w-full h-11 pl-11 pr-10 bg-secondary/80 text-foreground text-sm rounded-full border border-border/50 outline-none focus:ring-2 focus:ring-green-500/25 focus:border-green-500/40 focus:bg-secondary placeholder:text-muted-foreground transition-all duration-200"
      />
      {value && (
        <button type="button" onClick={clear} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}

function BottomPlayer() {
  const { currentTrack, isPlaying, togglePlay, next, previous, volume, setVolume, currentTime, duration, progress, seekTo, queue } = usePlayer();
  const [muted, setMuted] = useState(false);
  const prevVolume = { current: volume };

  if (!currentTrack) return null;

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    seekTo(pct * duration);
  };

  const toggleMute = () => {
    if (muted) { setVolume(prevVolume.current); setMuted(false); }
    else { prevVolume.current = volume; setVolume(0); setMuted(true); }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/40" style={{ background: 'hsl(220 22% 5% / 0.97)', backdropFilter: 'blur(24px)' }}>
      {/* Progress bar */}
      <div className="w-full h-1 bg-secondary cursor-pointer hover:h-1.5 transition-all group" onClick={handleSeek}>
        <div className="h-full bg-green-500 relative transition-all" style={{ width: `${progress}%` }}>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="flex items-center justify-between px-4 md:px-6 py-3 gap-4">
        {/* Track info */}
        <div className="flex items-center gap-3 flex-1 min-w-0 max-w-[280px]">
          <img src={currentTrack.thumbnail} alt={currentTrack.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-foreground truncate">{currentTrack.title}</p>
            <p className="text-[11px] text-muted-foreground truncate">{currentTrack.artist}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-0">
          <div className="flex items-center gap-4">
            <button className="text-muted-foreground hover:text-foreground transition-colors p-1 hidden sm:block">
              <Shuffle className="h-3.5 w-3.5" />
            </button>
            <button onClick={previous} className="text-muted-foreground hover:text-foreground transition-colors p-1">
              <SkipBack className="h-4 w-4 fill-current" />
            </button>
            <button
              onClick={togglePlay}
              className="h-9 w-9 rounded-full bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
            >
              {isPlaying
                ? <Pause className="h-3.5 w-3.5 text-background fill-current" />
                : <Play className="h-3.5 w-3.5 text-background ml-0.5 fill-current" />}
            </button>
            <button onClick={next} disabled={queue.length === 0} className="text-muted-foreground hover:text-foreground transition-colors p-1 disabled:opacity-40">
              <SkipForward className="h-4 w-4 fill-current" />
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors p-1 hidden sm:block">
              <Repeat className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground tabular-nums mt-0.5">
            <span className="w-8 text-right">{formatTime(currentTime)}</span>
            <span className="opacity-30">·</span>
            <span className="w-8">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume */}
        <div className="hidden md:flex items-center gap-2 w-[160px] justify-end">
          <button onClick={toggleMute} className="text-muted-foreground hover:text-foreground transition-colors">
            {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min={0} max={100} value={muted ? 0 : volume}
            onChange={e => { setVolume(Number(e.target.value)); setMuted(false); }}
            className="w-24 h-1 bg-secondary rounded-full accent-green-500 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

function MusicApp() {
  const [currentView, setCurrentView] = useState('home');
  const [collapsed, setCollapsed] = useState(false);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { queue, removeFromQueue, currentTrack } = usePlayer();

  const loadTrending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await getTrendingMusic();
      setTracks(results);
    } catch (e: any) {
      setError(e.message || 'Failed to load trending music');
      toast.error('Could not load trending music.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadTrending(); }, [loadTrending]);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    setCurrentView('search');
    setLoading(true);
    setError(null);
    try {
      const results = await searchYouTube(query);
      setTracks(results);
    } catch (e: any) {
      setError(e.message || 'Search failed');
      toast.error('Search failed.');
    }
    setLoading(false);
  }, []);

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    if (view === 'home' || view === 'trending') {
      loadTrending();
      setSearchQuery('');
      setError(null);
    }
  };

  const sidebarWidth = collapsed ? '4rem' : '14rem';

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'trending', label: 'Trending', icon: TrendingUp },
  ];
  const libraryItems = [
    { id: 'queue', label: 'Queue', icon: ListMusic },
  ];
  const legalItems = [
    { id: 'terms', label: 'Terms', icon: FileText },
    { id: 'privacy', label: 'Privacy', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background" style={{ paddingBottom: currentTrack ? '5.5rem' : '0' }}>
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 z-30 flex flex-col border-r border-border/30 transition-all duration-300 ease-out`}
        style={{ width: sidebarWidth, background: 'hsl(220 22% 4%)' }}
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 px-4 shrink-0">
          <img src={sarmaxLogo} alt="Sarmax" className="h-7 w-7 shrink-0" />
          {!collapsed && <span className="font-display font-bold text-foreground text-base tracking-tight">Sarmax</span>}
        </div>

        {/* Back to home */}
        {!collapsed && (
          <div className="px-2.5 pb-2">
            <Link to="/" className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all">
              <Home className="h-[15px] w-[15px] shrink-0" />
              <span>Switch App</span>
            </Link>
          </div>
        )}

        <nav className="flex-1 py-2 px-2.5 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            const isActive = currentView === item.id || (item.id === 'home' && currentView === 'search');
            return (
              <button key={item.id} onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${isActive ? 'bg-white/8 text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                <item.icon className={`h-[17px] w-[17px] shrink-0 ${isActive ? 'text-green-400' : ''}`} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}

          {!collapsed && <div className="pt-5 pb-1.5 px-3"><span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/40">Library</span></div>}

          {libraryItems.map(item => {
            const isActive = currentView === item.id;
            return (
              <button key={item.id} onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${isActive ? 'bg-white/8 text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                <item.icon className={`h-[17px] w-[17px] shrink-0 ${isActive ? 'text-green-400' : ''}`} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && queue.length > 0 && item.id === 'queue' && (
                  <span className="ml-auto text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full font-semibold">{queue.length}</span>
                )}
              </button>
            );
          })}

          <div className="pt-5 pb-1.5">
            {!collapsed && <span className="px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/40">Legal</span>}
          </div>

          {legalItems.map(item => (
            <Link key={item.id} to={`/${item.id}`}
              className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-[11px] font-medium text-muted-foreground/50 hover:text-muted-foreground transition-all">
              <item.icon className="h-[14px] w-[14px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-10 border-t border-border/20 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Main content */}
      <main className="transition-all duration-300 ease-out" style={{ marginLeft: sidebarWidth }}>
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-5">
          {/* Header */}
          {currentView !== 'queue' && (
            <div className="flex items-center justify-between mb-6 gap-4">
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground flex items-center gap-2 shrink-0">
                {currentView === 'search' && searchQuery
                  ? <>Results for "<span className="text-green-400">{searchQuery}</span>"</>
                  : currentView === 'trending'
                    ? <><TrendingUp className="h-5 w-5 text-green-400" /> Trending Music</>
                    : <><Music className="h-5 w-5 text-green-400" /> Good Vibes 🎵</>
                }
              </h1>
              <SearchBar onSearch={handleSearch} />
            </div>
          )}

          {/* Queue view */}
          {currentView === 'queue' && (
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <ListMusic className="h-6 w-6 text-green-400" /> Queue
              </h1>
              {queue.length === 0 ? (
                <div className="text-center py-20">
                  <ListMusic className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground">Your queue is empty</p>
                  <p className="text-sm text-muted-foreground/60 mt-1">Add songs to listen next</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {queue.map((track, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border/40 hover:border-border transition-all">
                      <span className="text-muted-foreground/50 text-sm w-5 text-center">{i + 1}</span>
                      <img src={track.thumbnail} alt={track.title} className="w-10 h-10 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{track.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">{track.duration}</span>
                      <button onClick={() => removeFromQueue(i)} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Track grid */}
          {currentView !== 'queue' && (
            <>
              {loading && (
                <div className="flex items-center justify-center py-20">
                  <div className="w-8 h-8 border-3 border-green-500 border-t-transparent rounded-full animate-spin" style={{ borderWidth: 3 }} />
                </div>
              )}
              {error && !loading && (
                <div className="text-center py-20">
                  <p className="text-destructive mb-2">{error}</p>
                  <button onClick={loadTrending} className="text-sm text-muted-foreground hover:text-foreground underline">Try again</button>
                </div>
              )}
              {!loading && !error && tracks.length === 0 && (
                <div className="text-center py-20">
                  <Music className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
                  <p className="text-muted-foreground">No tracks found</p>
                </div>
              )}
              {!loading && !error && tracks.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {tracks.map(track => <TrackCard key={track.id} track={track} />)}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <BottomPlayer />
    </div>
  );
}

export default function MusicPage() {
  return (
    <PlayerProvider>
      <MusicApp />
    </PlayerProvider>
  );
}
