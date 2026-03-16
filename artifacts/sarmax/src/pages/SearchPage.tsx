import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon, Film, Tv } from 'lucide-react';
import MovieNavbar from '@/components/movies/Navbar';
import Footer from '@/components/movies/Footer';
import MovieCard from '@/components/movies/MovieCard';
import { searchMovies, Movie } from '@/lib/tmdb';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = query.trim();
      setDebouncedQuery(trimmed);
      if (trimmed) setSearchParams({ q: trimmed });
      else setSearchParams({});
    }, 400);
    return () => clearTimeout(timer);
  }, [query, setSearchParams]);

  const { data: results = [], isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchMovies(debouncedQuery),
    enabled: debouncedQuery.length > 0,
  });

  const movies = results.filter((r: Movie) => r.media_type === 'movie');
  const tvShows = results.filter((r: Movie) => r.media_type === 'tv');

  return (
    <div className="min-h-screen bg-background">
      <MovieNavbar />
      <div className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display font-black text-4xl md:text-5xl text-foreground mb-3">Search</h1>
          <p className="text-muted-foreground mb-8">Find movies and TV shows</p>
          <div className="max-w-xl mx-auto relative">
            <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search for movies, TV shows..."
              value={query}
              onChange={e => setQuery(e.target.value.slice(0, 100))}
              className="search-input w-full pl-14 pr-6 py-4 text-base"
              autoFocus
            />
          </div>
        </div>

        {isLoading && debouncedQuery && (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && debouncedQuery && results.length === 0 && (
          <div className="text-center py-20">
            <SearchIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <h2 className="text-xl font-semibold text-foreground mb-2">No results found</h2>
            <p className="text-muted-foreground text-sm">Try searching for something else</p>
          </div>
        )}

        {!debouncedQuery && !query && (
          <div className="text-center py-20">
            <SearchIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground">Start typing to search</p>
          </div>
        )}

        {movies.length > 0 && (
          <div className="mb-10">
            <h2 className="font-display font-bold text-xl text-foreground mb-4 flex items-center gap-2">
              <Film className="w-5 h-5 text-primary" /> Movies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
            </div>
          </div>
        )}

        {tvShows.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-xl text-foreground mb-4 flex items-center gap-2">
              <Tv className="w-5 h-5 text-blue-400" /> TV Shows
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {tvShows.map(show => <MovieCard key={show.id} movie={show} />)}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
