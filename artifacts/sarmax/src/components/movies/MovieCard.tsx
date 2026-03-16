import { Link } from 'react-router-dom';
import { Star, Play } from 'lucide-react';
import { Movie, getImageUrl } from '@/lib/tmdb';

interface MovieCardProps {
  movie: Movie;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const posterUrl = getImageUrl(movie.poster_path, 'w300');
  const title = movie.title || movie.name || 'Untitled';
  const mediaType = movie.media_type || 'movie';
  const rating = movie.vote_average?.toFixed(1);

  return (
    <Link to={`/watch/${mediaType}/${movie.id}`}>
      <div className="movie-card-hover relative overflow-hidden rounded-xl bg-card border border-border/50 cursor-pointer">
        <div className="aspect-[2/3] relative">
          {posterUrl ? (
            <img src={posterUrl} alt={title} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-xs px-2 text-center">{title}</div>
          )}
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
            <div className="w-full">
              <div className="flex items-center justify-center mb-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/90 text-primary-foreground">
                  <Play className="w-5 h-5 fill-current" />
                </div>
              </div>
              <p className="text-xs font-semibold text-foreground text-center line-clamp-2">{title}</p>
            </div>
          </div>
        </div>

        {/* Rating badge */}
        {rating && parseFloat(rating) > 0 && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-background/90 backdrop-blur-sm px-1.5 py-0.5 rounded-md">
            <Star className="w-2.5 h-2.5 text-primary fill-current" />
            <span className="text-xs font-semibold text-foreground">{rating}</span>
          </div>
        )}

        {/* Media type badge */}
        {movie.media_type === 'tv' && (
          <div className="absolute top-2 left-2 bg-blue-500/90 backdrop-blur-sm px-1.5 py-0.5 rounded-md">
            <span className="text-xs font-semibold text-white">TV</span>
          </div>
        )}
      </div>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground truncate px-0.5">{title}</p>
    </Link>
  );
};

export default MovieCard;
