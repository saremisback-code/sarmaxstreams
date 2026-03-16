import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import { Movie } from '@/lib/tmdb';

interface MovieRowProps {
  title: string;
  movies: Movie[];
}

const MovieRow = ({ title, movies }: MovieRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      setCanScrollLeft(scrollRef.current.scrollLeft > 0);
      setCanScrollRight(scrollRef.current.scrollLeft + scrollRef.current.clientWidth < scrollRef.current.scrollWidth - 10);
    }
  };

  useEffect(() => { checkScroll(); }, [movies]);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -scrollRef.current.clientWidth * 0.8 : scrollRef.current.clientWidth * 0.8, behavior: 'smooth' });
      setTimeout(checkScroll, 350);
    }
  };

  if (!movies.length) return null;

  return (
    <section className="py-5">
      <div className="flex items-center justify-between mb-3 px-4 md:px-8">
        <h2 className="font-display font-bold text-lg md:text-xl text-foreground">{title}</h2>
        <div className="flex items-center gap-1.5">
          <button onClick={() => scroll('left')} disabled={!canScrollLeft}
            className="p-1.5 rounded-full bg-secondary text-foreground transition-all disabled:opacity-30 hover:bg-muted">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll('right')} disabled={!canScrollRight}
            className="p-1.5 rounded-full bg-secondary text-foreground transition-all disabled:opacity-30 hover:bg-muted">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="relative">
        <div ref={scrollRef} onScroll={checkScroll}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 md:px-8 pb-3">
          {movies.map((movie) => (
            <div key={movie.id} className="flex-shrink-0 w-[130px] md:w-[160px]">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovieRow;
