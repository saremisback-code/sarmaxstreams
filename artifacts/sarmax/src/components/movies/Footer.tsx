import { Link } from 'react-router-dom';
import sarmaxLogo from '@/assets/sarmax-logo.png';

const Footer = () => (
  <footer className="bg-card/20 border-t border-border/30 mt-16">
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 mb-3">
            <img src={sarmaxLogo} alt="Sarmax" className="h-6 w-6" />
            <span className="font-display font-bold text-foreground">SARMAX</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">A search engine for publicly available media links. We do not host any content.</p>
        </div>
        <div>
          <h4 className="font-semibold text-foreground text-sm mb-3">Browse</h4>
          <ul className="space-y-1.5">
            <li><Link to="/movies" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Home</Link></li>
            <li><Link to="/movies/browse" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Movies</Link></li>
            <li><Link to="/tv" className="text-xs text-muted-foreground hover:text-foreground transition-colors">TV Shows</Link></li>
            <li><Link to="/search" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Search</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground text-sm mb-3">More</h4>
          <ul className="space-y-1.5">
            <li><Link to="/music" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Music</Link></li>
            <li><Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Home</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-foreground text-sm mb-3">Legal</h4>
          <ul className="space-y-1.5">
            <li><Link to="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Terms</Link></li>
            <li><Link to="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">Privacy</Link></li>
            <li><Link to="/dmca" className="text-xs text-muted-foreground hover:text-foreground transition-colors">DMCA</Link></li>
          </ul>
        </div>
      </div>
      <div className="pt-6 border-t border-border/30 text-center space-y-2">
        <p className="text-[11px] text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          <strong className="text-foreground/70">Disclaimer:</strong> SARMAX does not host, store, or upload any video files. All content is provided by non-affiliated third-party sources. We are a search engine that indexes publicly available links. If you believe any content infringes your copyright, please visit our <Link to="/dmca" className="text-primary hover:underline">DMCA page</Link>.
        </p>
        <p className="text-[11px] text-muted-foreground/50">© {new Date().getFullYear()} SARMAX. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
