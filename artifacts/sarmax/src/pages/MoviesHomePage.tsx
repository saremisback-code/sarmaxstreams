import { useQuery } from '@tanstack/react-query';
import MovieNavbar from '@/components/movies/Navbar';
import HeroSection from '@/components/movies/HeroSection';
import MovieRow from '@/components/movies/MovieRow';
import Footer from '@/components/movies/Footer';
import { fetchTrending, fetchPopularMovies, fetchTopRated, fetchPopularTV, fetchUpcoming, fetchNowPlaying } from '@/lib/tmdb';

const STALE = 1000 * 60 * 30;

export default function MoviesHomePage() {
  const { data: trending = [] } = useQuery({ queryKey: ['trending'], queryFn: fetchTrending, staleTime: STALE });
  const { data: popular = [] } = useQuery({ queryKey: ['popular'], queryFn: fetchPopularMovies, staleTime: STALE });
  const { data: topRated = [] } = useQuery({ queryKey: ['topRated'], queryFn: fetchTopRated, staleTime: STALE });
  const { data: tvShows = [] } = useQuery({ queryKey: ['tvShows'], queryFn: fetchPopularTV, staleTime: STALE });
  const { data: upcoming = [] } = useQuery({ queryKey: ['upcoming'], queryFn: fetchUpcoming, staleTime: STALE });
  const { data: nowPlaying = [] } = useQuery({ queryKey: ['nowPlaying'], queryFn: fetchNowPlaying, staleTime: STALE });

  return (
    <div className="min-h-screen bg-background">
      <MovieNavbar />
      <div className="pt-14">
        <HeroSection />
        <div className="pb-8">
          <MovieRow title="Trending This Week" movies={trending} />
          <MovieRow title="Now Playing" movies={nowPlaying} />
          <MovieRow title="Popular Movies" movies={popular} />
          <MovieRow title="Top Rated" movies={topRated} />
          <MovieRow title="TV Shows" movies={tvShows} />
          <MovieRow title="Coming Soon" movies={upcoming} />
        </div>
      </div>
      <Footer />
    </div>
  );
}
