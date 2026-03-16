import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X } from 'lucide-react';
import sarmaxLogo from '@/assets/sarmax-logo.png';

const MovieNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const navLinks = [
    { name: 'Home', path: '/movies' },
    { name: 'Movies', path: '/movies/browse' },
    { name: 'TV Shows', path: '/tv' },
    { name: 'Search', path: '/search' },
  ];

  return (
    <>
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50 px-4 md:px-8 py-3 border-b border-border/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity touch-manipulation">
              <img src={sarmaxLogo} alt="Sarmax" className="h-7 w-7" />
              <span className="font-display font-bold text-lg tracking-tight text-foreground">SARMAX</span>
            </Link>
            <div className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`nav-link text-sm ${location.pathname === link.path ? 'text-foreground' : ''}`}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value.slice(0, 100))}
                  className="search-input w-44 lg:w-56 pl-9 pr-4 py-2 text-sm"
                />
              </div>
            </form>

            <button
              className="lg:hidden text-muted-foreground hover:text-foreground transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center touch-manipulation"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="lg:hidden border-t border-border/30 mt-3 pt-3 pb-2 px-2 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all touch-manipulation"
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2">
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search movies, TV shows..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value.slice(0, 100))}
                    className="search-input w-full pl-9 pr-4 py-2 text-sm"
                  />
                </div>
              </form>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default MovieNavbar;
