import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Play, Star, Clock, Calendar, ArrowLeft, AlertCircle, Loader2, ChevronDown, Maximize2 } from 'lucide-react';
import MovieNavbar from '@/components/movies/Navbar';
import Footer from '@/components/movies/Footer';
import { fetchMovieDetails, getImageUrl } from '@/lib/tmdb';

const getServers = (type: string, id: string, season?: number, episode?: number) => {
  const isTv = type === 'tv';
  return [
    {
      name: 'Server 1',
      url: isTv
        ? `https://vidsrc.cc/v2/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.cc/v2/embed/movie/${id}`,
    },
    {
      name: 'Server 2',
      url: isTv
        ? `https://vidsrc.me/embed/tv?tmdb=${id}&season=${season}&episode=${episode}`
        : `https://vidsrc.me/embed/movie?tmdb=${id}`,
    },
    {
      name: 'Server 3',
      url: isTv
        ? `https://vidsrc.icu/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.icu/embed/movie/${id}`,
    },
  ];
};

export default function WatchPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [currentServerIndex, setCurrentServerIndex] = useState(0);
  const [isLoadingStream, setIsLoadingStream] = useState(true);
  const [allFailed, setAllFailed] = useState(false);
  const [isPlayerFullscreen, setIsPlayerFullscreen] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const { data: movie, isLoading } = useQuery({
    queryKey: ['movie', type, id],
    queryFn: () => fetchMovieDetails(Number(id), type as 'movie' | 'tv'),
    enabled: !!id,
  });

  const servers = getServers(type || 'movie', id || '', selectedSeason, selectedEpisode);

  useEffect(() => {
    setCurrentServerIndex(0);
    setIsLoadingStream(true);
    setAllFailed(false);
  }, [id, selectedSeason, selectedEpisode]);

  useEffect(() => {
    if (allFailed) return;
    const timeout = setTimeout(() => {
      if (isLoadingStream && currentServerIndex < servers.length - 1) {
        setCurrentServerIndex(prev => prev + 1);
      } else if (isLoadingStream) {
        setAllFailed(true);
        setIsLoadingStream(false);
      }
    }, 10000);
    return () => clearTimeout(timeout);
  }, [currentServerIndex, isLoadingStream, allFailed, servers.length]);

  const togglePlayerFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen();
      setIsPlayerFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsPlayerFullscreen(false);
    }
  };

  useEffect(() => {
    const handler = () => setIsPlayerFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <MovieNavbar />
        <div className="pt-24 text-center py-20">
          <h1 className="text-2xl font-bold text-foreground">Content not found</h1>
          <Link to="/movies" className="text-primary hover:underline mt-4 inline-block">Back to Home</Link>
        </div>
      </div>
    );
  }

  const title = movie.title || movie.name || 'Untitled';
  const releaseYear = (movie.release_date || movie.first_air_date)?.split('-')[0];
  const rating = movie.vote_average?.toFixed(1);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const backdropUrl = getImageUrl(movie.backdrop_path, 'original');
  const posterUrl = getImageUrl(movie.poster_path, 'w500');
  const numSeasons = movie.number_of_seasons;

  return (
    <div className="min-h-screen bg-background">
      <MovieNavbar />
      <div className="pt-14">
        {/* ─── Player Container ─── */}
        <div
          ref={playerContainerRef}
          className="relative w-full bg-black"
          style={{
            aspectRatio: isPlayerFullscreen ? undefined : '16/9',
            maxHeight: isPlayerFullscreen ? '100vh' : '76vh',
            height: isPlayerFullscreen ? '100vh' : undefined,
          }}
        >
          {/* Loading overlay */}
          {isLoadingStream && !allFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-20"
              style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}>
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-2 border-white/10 border-t-primary animate-spin" />
                <Play className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-primary fill-current ml-0.5" />
              </div>
              <div className="text-center">
                <p className="text-white font-semibold text-sm">Loading {servers[currentServerIndex]?.name}</p>
                <p className="text-white/40 text-xs mt-1">{title}</p>
              </div>
            </div>
          )}

          {/* Failed state */}
          {allFailed ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-background">
              <AlertCircle className="w-12 h-12 text-destructive/60" />
              <div className="text-center">
                <h2 className="text-xl font-bold text-foreground mb-2">Stream Unavailable</h2>
                <p className="text-muted-foreground text-sm max-w-xs">All servers are currently unavailable. Please try another server below.</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                {servers.map((s, i) => (
                  <button key={i}
                    onClick={() => { setCurrentServerIndex(i); setIsLoadingStream(true); setAllFailed(false); }}
                    className="px-5 py-2.5 rounded-full bg-secondary text-sm font-medium text-foreground hover:bg-muted transition-colors border border-border">
                    Retry {s.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* The iframe is slightly oversized to crop potential ad bars at edges */
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -inset-[2px]">
                <iframe
                  ref={iframeRef}
                  src={servers[currentServerIndex]?.url}
                  className="w-full h-full"
                  allowFullScreen
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  onLoad={() => setIsLoadingStream(false)}
                  title={title}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
                />
              </div>
            </div>
          )}

          {/* Fullscreen button */}
          {!allFailed && (
            <button
              onClick={togglePlayerFullscreen}
              className="absolute bottom-3 right-3 z-30 p-2 rounded-lg transition-all opacity-0 hover:opacity-100 focus:opacity-100"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
              title="Toggle fullscreen"
            >
              <Maximize2 className="w-4 h-4 text-white" />
            </button>
          )}
        </div>

        {/* ─── Server + Season controls ─── */}
        <div className="border-b border-border/40" style={{ background: 'hsl(220 20% 7%)' }}>
          <div className="flex flex-wrap items-center gap-2 px-4 md:px-8 py-3">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mr-1">Server:</span>
            {servers.map((s, i) => (
              <button key={i}
                onClick={() => { setCurrentServerIndex(i); setIsLoadingStream(true); setAllFailed(false); }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${i === currentServerIndex ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-muted border border-border/50'}`}>
                {s.name}
              </button>
            ))}
          </div>

          {/* TV Season/Episode */}
          {type === 'tv' && numSeasons && (
            <div className="flex flex-wrap items-center gap-4 px-4 md:px-8 py-3 border-t border-border/30">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Season:</span>
                <div className="relative">
                  <select
                    value={selectedSeason}
                    onChange={e => { setSelectedSeason(Number(e.target.value)); setSelectedEpisode(1); }}
                    className="bg-secondary border border-border text-foreground text-sm rounded-lg px-3 py-1.5 pr-8 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {Array.from({ length: numSeasons }, (_, i) => i + 1).map(s => (
                      <option key={s} value={s}>Season {s}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Episode:</span>
                <div className="relative">
                  <select
                    value={selectedEpisode}
                    onChange={e => setSelectedEpisode(Number(e.target.value))}
                    className="bg-secondary border border-border text-foreground text-sm rounded-lg px-3 py-1.5 pr-8 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {Array.from({ length: 24 }, (_, i) => i + 1).map(e => (
                      <option key={e} value={e}>Episode {e}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ─── Movie Info ─── */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            {posterUrl && (
              <div className="flex-shrink-0">
                <img src={posterUrl} alt={title} className="w-36 md:w-44 rounded-xl shadow-2xl border border-border/40" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <Link to="/movies" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
                <ArrowLeft className="w-4 h-4" /> Back
              </Link>
              <h1 className="font-display font-black text-3xl md:text-4xl text-foreground mb-2 leading-tight">{title}</h1>
              {movie.tagline && <p className="text-primary/80 text-sm italic mb-4">{movie.tagline}</p>}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                {rating && parseFloat(rating) > 0 && (
                  <span className="flex items-center gap-1.5 text-foreground font-bold">
                    <Star className="w-4 h-4 text-primary fill-current" /> {rating}
                  </span>
                )}
                {releaseYear && <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {releaseYear}</span>}
                {runtime && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {runtime}</span>}
                {numSeasons && <span>{numSeasons} Season{numSeasons > 1 ? 's' : ''}</span>}
              </div>

              {movie.genres && movie.genres.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {movie.genres.map(g => (
                    <span key={g.id} className="px-3 py-1 rounded-full bg-secondary text-xs font-medium text-secondary-foreground border border-border/50">{g.name}</span>
                  ))}
                </div>
              )}
              {movie.overview && <p className="text-muted-foreground leading-relaxed text-sm mb-6 max-w-2xl">{movie.overview}</p>}

              {movie.credits && movie.credits.cast.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-sm text-muted-foreground/60 uppercase tracking-widest mb-3">Cast</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.credits.cast.slice(0, 8).map(actor => (
                      <div key={actor.id} className="flex items-center gap-2 bg-secondary/60 rounded-full px-3 py-1.5 border border-border/30">
                        {actor.profile_path ? (
                          <img src={getImageUrl(actor.profile_path, 'w200')!} alt={actor.name} className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                            {actor.name.charAt(0)}
                          </div>
                        )}
                        <span className="text-xs text-foreground/80 font-medium">{actor.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
