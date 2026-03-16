import { useQuery } from '@tanstack/react-query';
import MovieNavbar from '@/components/movies/Navbar';
import Footer from '@/components/movies/Footer';
import MovieCard from '@/components/movies/MovieCard';
import { fetchPopularTV, fetchAiringToday } from '@/lib/tmdb';
import { Tv } from 'lucide-react';

export default function TVPage() {
  const { data: popular = [] } = useQuery({ queryKey: ['popularTV'], queryFn: fetchPopularTV });
  const { data: airing = [] } = useQuery({ queryKey: ['airingToday'], queryFn: fetchAiringToday });

  const allTV = [...airing, ...popular].filter(
    (show, index, self) => index === self.findIndex(s => s.id === show.id)
  ).map(show => ({ ...show, media_type: 'tv' }));

  return (
    <div className="min-h-screen bg-background">
      <MovieNavbar />
      <div className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Tv className="w-7 h-7 text-blue-400" />
          <h1 className="font-display font-black text-3xl md:text-4xl text-foreground">TV Shows</h1>
        </div>
        {allTV.length === 0 ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {allTV.map(show => <MovieCard key={show.id} movie={show} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
