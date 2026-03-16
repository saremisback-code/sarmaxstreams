import { useQuery } from '@tanstack/react-query';
import MovieNavbar from '@/components/movies/Navbar';
import Footer from '@/components/movies/Footer';
import MovieCard from '@/components/movies/MovieCard';
import { fetchPopularMovies, fetchTopRated, fetchUpcoming } from '@/lib/tmdb';
import { Film } from 'lucide-react';

export default function MoviesPage() {
  const { data: popular = [] } = useQuery({ queryKey: ['popularMovies'], queryFn: fetchPopularMovies });
  const { data: topRated = [] } = useQuery({ queryKey: ['topRatedMovies'], queryFn: fetchTopRated });
  const { data: upcoming = [] } = useQuery({ queryKey: ['upcomingMovies'], queryFn: fetchUpcoming });

  const allMovies = [...popular, ...topRated, ...upcoming].filter(
    (movie, index, self) => index === self.findIndex(m => m.id === movie.id)
  );

  return (
    <div className="min-h-screen bg-background">
      <MovieNavbar />
      <div className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Film className="w-7 h-7 text-primary" />
          <h1 className="font-display font-black text-3xl md:text-4xl text-foreground">All Movies</h1>
        </div>
        {allMovies.length === 0 ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {allMovies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
