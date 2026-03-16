import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import sarmaxLogo from '@/assets/sarmax-logo.png';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <img src={sarmaxLogo} alt="Sarmax" className="h-12 w-12 mb-6 opacity-60" />
      <h1 className="font-display font-black text-8xl text-gradient mb-4">404</h1>
      <h2 className="font-display font-bold text-2xl text-foreground mb-3">Page not found</h2>
      <p className="text-muted-foreground text-sm mb-8 max-w-sm">The page you're looking for doesn't exist or has been moved.</p>
      <div className="flex items-center gap-3">
        <button onClick={() => window.history.back()} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" /> Go Back
        </button>
        <Link to="/" className="btn-primary">
          <Home className="w-4 h-4" /> Home
        </Link>
      </div>
    </div>
  );
}
