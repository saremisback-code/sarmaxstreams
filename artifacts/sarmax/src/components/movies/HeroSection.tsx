import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Play, TrendingUp, Info } from 'lucide-react';
import { fetchTrending, getImageUrl } from '@/lib/tmdb';
import { useState, useEffect } from 'react';

const HeroSection = () => {
  const { data: trending = [] } = useQuery({
    queryKey: ['trending'],
    queryFn: fetchTrending,
    staleTime: 1000 * 60 * 60,
  });

  const featured = trending.slice(0, 5).filter(m => m.backdrop_path);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (featured.length === 0) return;
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % featured.length);
        setFade(true);
      }, 400);
    }, 7000);
    return () => clearInterval(interval);
  }, [featured.length]);

  const current = featured[currentIndex];
  const backdropUrl = current ? getImageUrl(current.backdrop_path, 'original') : null;
  const title = current?.title || current?.name || '';
  const overview = current?.overview || '';
  const mediaType = current?.media_type || 'movie';

  return (
    <section className="relative min-h-[80vh] flex items-end pb-16 md:pb-24 px-4 md:px-8 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0">
        {backdropUrl ? (
          <img
            key={currentIndex}
            src={backdropUrl}
            alt={title}
            className={`w-full h-full object-cover transition-opacity duration-500 ${fade ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <div className="hero-section w-full h-full" />
        )}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, hsl(220 20% 6%) 0%, hsl(220 20% 6% / 0.6) 50%, hsl(220 20% 6% / 0.2) 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, hsl(220 20% 6%) 0%, transparent 60%)' }} />
      </div>

      <div className="relative max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold text-primary uppercase tracking-widest">Trending Now</span>
        </div>
        <h1 className="font-display font-black text-4xl md:text-6xl lg:text-7xl text-foreground mb-4 max-w-2xl leading-[1.05]">
          {title || 'UNLIMITED FREE STREAMING'}
        </h1>
        <p className="text-muted-foreground text-base md:text-lg mb-8 max-w-xl leading-relaxed line-clamp-3">
          {overview || 'Enjoy thousands of movies and TV shows in high definition. Fast, free, no signup.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {current ? (
            <Link to={`/watch/${mediaType}/${current.id}`} className="btn-primary">
              <Play className="w-5 h-5 fill-current" /> Watch Now
            </Link>
          ) : (
            <Link to="/movies/browse" className="btn-primary">
              <Play className="w-5 h-5 fill-current" /> Browse All
            </Link>
          )}
          {current && (
            <Link to={`/watch/${mediaType}/${current.id}`} className="btn-secondary">
              <Info className="w-4 h-4" /> More Info
            </Link>
          )}
        </div>

        {featured.length > 1 && (
          <div className="flex items-center gap-1.5 mt-8">
            {featured.map((_, i) => (
              <button key={i} onClick={() => { setFade(false); setTimeout(() => { setCurrentIndex(i); setFade(true); }, 300); }}
                className={`h-1 rounded-full transition-all duration-500 ${i === currentIndex ? 'w-8 bg-primary' : 'w-3 bg-muted-foreground/30 hover:bg-muted-foreground/60'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSection;
