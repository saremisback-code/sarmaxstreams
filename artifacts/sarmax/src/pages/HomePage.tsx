import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Play, Music, Film, Tv2, Star, Zap, Shield, ChevronRight, Radio,
  Globe, Clock, Users, Wifi, CheckCircle2, TrendingUp, Lock, Sparkles,
  Monitor, Smartphone, Laptop
} from 'lucide-react';
import sarmaxLogo from '@/assets/sarmax-logo.png';

function getGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return { text: 'Good Morning', emoji: '☀️' };
  if (h >= 12 && h < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
  if (h >= 17 && h < 21) return { text: 'Good Evening', emoji: '🌇' };
  return { text: 'Good Night', emoji: '🌙' };
}

const STATS = [
  { value: '10,000+', label: 'Movies & Shows' },
  { value: '100+', label: 'Live Sports Channels' },
  { value: '500M+', label: 'Songs on Music' },
  { value: '0', label: 'Subscriptions Required' },
];

const FEATURES = [
  { icon: Zap, title: 'Instant Streaming', desc: 'No buffering, no ads on our platform. Just click and watch in seconds.', color: 'text-yellow-400' },
  { icon: Shield, title: 'No Account Needed', desc: 'We never ask for your email or personal information. Your privacy is sacred.', color: 'text-green-400' },
  { icon: Globe, title: 'Worldwide Content', desc: 'Movies, TV and sports from every corner of the globe — always up to date.', color: 'text-blue-400' },
  { icon: Monitor, title: 'Any Device', desc: 'Works perfectly on desktop, tablet or phone. Responsive by design.', color: 'text-purple-400' },
  { icon: TrendingUp, title: 'Always Fresh', desc: 'Updated daily with the latest releases, trending content, and live events.', color: 'text-primary' },
  { icon: Lock, title: 'Secure & Clean', desc: 'No trackers, no malware, no shady links. A safe environment for everyone.', color: 'text-red-400' },
];

const PERKS = [
  'Free HD streaming — no credit card ever',
  'Movies and TV shows updated daily',
  'Live sports from 100+ global broadcasters',
  '500 million songs via YouTube Music',
  'Works on all browsers and devices',
  'No pop-ups, no redirects on our pages',
  'Auto-server failover for maximum uptime',
  'Season & episode picker for every TV show',
];

const MOVIE_POSTERS = [
  'https://image.tmdb.org/t/p/w300/1E5baAaEse26fej7uHcjOgEE2t2.jpg',
  'https://image.tmdb.org/t/p/w300/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg',
  'https://image.tmdb.org/t/p/w300/lMGKWP93FJExgHrpYenOK2qCeS1.jpg',
  'https://image.tmdb.org/t/p/w300/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  'https://image.tmdb.org/t/p/w300/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
  'https://image.tmdb.org/t/p/w300/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
  'https://image.tmdb.org/t/p/w300/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
  'https://image.tmdb.org/t/p/w300/rktDFPbfHfUbArZ6OOOKsXcv0Bm.jpg',
];

export default function HomePage() {
  const greeting = getGreeting();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Nav */}
      <nav className="glass-nav fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-3.5 border-b border-border/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={sarmaxLogo} alt="Sarmax" className="h-8 w-8" />
            <span className="text-lg font-bold font-display tracking-tight text-foreground">SARMAX</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link to="/movies" className="hidden md:block text-sm text-muted-foreground hover:text-foreground transition-colors px-3.5 py-2">Movies & TV</Link>
            <Link to="/music" className="hidden md:block text-sm text-muted-foreground hover:text-foreground transition-colors px-3.5 py-2">Music</Link>
            <Link to="/sports" className="hidden md:block text-sm text-muted-foreground hover:text-foreground transition-colors px-3.5 py-2">Sports Live</Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-20 overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-48 -left-48 w-[500px] h-[500px] rounded-full opacity-15" style={{ background: 'radial-gradient(circle, hsl(45 95% 58% / 0.5) 0%, transparent 65%)' }} />
          <div className="absolute top-1/3 -right-48 w-[500px] h-[500px] rounded-full opacity-12" style={{ background: 'radial-gradient(circle, hsl(220 80% 65% / 0.45) 0%, transparent 65%)' }} />
          <div className="absolute top-2/3 left-1/3 w-[400px] h-[400px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, hsl(141 70% 50% / 0.4) 0%, transparent 65%)' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-10 text-center">
          {/* Greeting */}
          <div className="flex items-center justify-center gap-2 mb-5">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-sm font-medium"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>
              <span className="text-base">{greeting.emoji}</span>
              <span className="text-muted-foreground">{greeting.text}</span>
              <span className="w-px h-3.5 bg-border/60" />
              <Clock className="w-3.5 h-3.5 text-muted-foreground/60" />
              <span className="text-muted-foreground/60 text-xs tabular-nums">{formattedTime}</span>
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold uppercase tracking-widest mb-8">
            <Zap className="w-3 h-3" /> Free Unlimited Streaming — No Sign-up
          </div>

          {/* Main headline */}
          <h1 className="font-display font-black tracking-tight mb-6 leading-[0.95]">
            <span className="block text-foreground" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}>One Platform.</span>
            <span className="block text-gradient" style={{ fontSize: 'clamp(3rem, 8vw, 7rem)' }}>Everything.</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-4 leading-relaxed">
            Stream <strong className="text-foreground/80">movies</strong>, <strong className="text-foreground/80">TV shows</strong>, <strong className="text-foreground/80">music</strong> and <strong className="text-foreground/80">live sports</strong> — all from one stunning platform. No subscriptions, no credit cards, no sign-ups. Just pure entertainment at your fingertips.
          </p>
          <p className="text-muted-foreground/60 text-sm mb-12">{formattedDate}</p>

          {/* App cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-12">
            {/* Movies */}
            <Link to="/movies" className="group">
              <div className="relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                style={{ background: 'linear-gradient(135deg, hsl(220 18% 11%) 0%, hsl(220 18% 9%) 100%)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 0 0 0 transparent' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 24px 48px rgba(0,0,0,0.5), 0 0 60px rgba(250,200,50,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 0 0 0 transparent')}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                  style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(250,200,50,0.07) 0%, transparent 60%)' }} />
                <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'rgba(250,200,50,0.12)' }}>
                  <Film className="w-5 h-5 text-primary" />
                </div>
                <h2 className="font-display font-bold text-lg text-foreground mb-1.5">Movies & TV</h2>
                <p className="text-muted-foreground text-[13px] leading-relaxed mb-4">Thousands of titles in HD, updated daily. Watch any movie or TV show instantly.</p>
                <div className="flex items-center gap-1.5 text-primary text-[13px] font-semibold">
                  Start watching <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>

            {/* Music */}
            <Link to="/music" className="group">
              <div className="relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                style={{ background: 'linear-gradient(135deg, hsl(220 18% 11%) 0%, hsl(220 18% 9%) 100%)', border: '1px solid rgba(255,255,255,0.08)' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 24px 48px rgba(0,0,0,0.5), 0 0 60px rgba(74,222,128,0.06)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                  style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(74,222,128,0.07) 0%, transparent 60%)' }} />
                <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'rgba(74,222,128,0.12)' }}>
                  <Music className="w-5 h-5 text-green-400" />
                </div>
                <h2 className="font-display font-bold text-lg text-foreground mb-1.5">Music</h2>
                <p className="text-muted-foreground text-[13px] leading-relaxed mb-4">Search any song, artist or album. Stream from YouTube's entire library instantly.</p>
                <div className="flex items-center gap-1.5 text-green-400 text-[13px] font-semibold">
                  Listen now <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>

            {/* Sports */}
            <Link to="/sports" className="group">
              <div className="relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                style={{ background: 'linear-gradient(135deg, hsl(220 18% 11%) 0%, hsl(220 18% 9%) 100%)', border: '1px solid rgba(255,255,255,0.08)' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 24px 48px rgba(0,0,0,0.5), 0 0 60px rgba(99,160,255,0.06)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                  style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(99,160,255,0.07) 0%, transparent 60%)' }} />
                {/* LIVE pill */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold"
                  style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />LIVE
                </div>
                <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'rgba(99,160,255,0.12)' }}>
                  <Tv2 className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="font-display font-bold text-lg text-foreground mb-1.5">Sports TV</h2>
                <p className="text-muted-foreground text-[13px] leading-relaxed mb-4">100+ live channels — beIN, ESPN, Eurosport and more. Watch live, right now.</p>
                <div className="flex items-center gap-1.5 text-blue-400 text-[13px] font-semibold">
                  Watch live <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          </div>

          {/* Trust row */}
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground/60">
            {[
              { icon: Shield, label: 'No Sign-up Required' },
              { icon: Play, label: 'Instant Playback' },
              { icon: Radio, label: '100+ Live Channels' },
              { icon: Star, label: 'HD Quality' },
              { icon: Globe, label: 'Worldwide Content' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Poster strip */}
        <div className="relative w-full overflow-hidden h-52 md:h-72 mt-6">
          <div className="absolute inset-0 flex items-end justify-center gap-3 md:gap-4">
            {MOVIE_POSTERS.map((src, i) => (
              <div key={i}
                className="flex-shrink-0 rounded-xl overflow-hidden shadow-2xl"
                style={{
                  width: 'clamp(60px, 7vw, 100px)',
                  aspectRatio: '2/3',
                  transform: `translateY(${[20, 10, 25, 8, 22, 12, 18, 5][i]}%) rotate(${[-2, 1.5, -1, 2, -1.5, 1, -2, 1][i]}deg)`,
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" onError={e => (e.target as HTMLElement).style.display = 'none'} />
              </div>
            ))}
          </div>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 0%, hsl(220 20% 6%) 100%)' }} />
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="border-y border-border/30 py-10 px-6" style={{ background: 'hsl(220 18% 7%)' }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <p className="font-display font-black text-3xl md:text-4xl text-gradient mb-1">{value}</p>
              <p className="text-muted-foreground text-xs">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY SARMAX ── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/8 border border-primary/15 text-primary text-xs font-bold uppercase tracking-widest mb-4">
              <Sparkles className="w-3 h-3" /> Why Choose Sarmax
            </div>
            <h2 className="font-display font-black text-4xl md:text-5xl text-foreground mb-4">Built Different</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-base leading-relaxed">
              We built Sarmax because great entertainment shouldn't cost a fortune or require you to hand over your data. Everything here is free, fast and beautiful.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="p-6 rounded-2xl border border-border/50 hover:border-border transition-colors"
                style={{ background: 'hsl(220 18% 8%)' }}>
                <Icon className={`w-7 h-7 ${color} mb-4`} />
                <h3 className="font-display font-bold text-base text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PERKS CHECKLIST ── */}
      <section className="py-20 px-6" style={{ background: 'hsl(220 18% 7%)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold uppercase tracking-widest mb-5">
                <CheckCircle2 className="w-3 h-3" /> Everything Included
              </div>
              <h2 className="font-display font-black text-3xl md:text-4xl text-foreground mb-4">Zero compromise.<br />Zero cost.</h2>
              <p className="text-muted-foreground leading-relaxed">
                Other platforms lock features behind paywalls. We give you everything, right from the start. No tiers, no trials, no tricks.
              </p>
            </div>
            <div className="space-y-3">
              {PERKS.map(perk => (
                <div key={perk} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <span className="text-sm text-foreground/80">{perk}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-display font-black text-4xl text-foreground mb-3">As easy as 1, 2, 3</h2>
          <p className="text-muted-foreground mb-14 max-w-lg mx-auto">No complexity. No setup. Just three steps to start enjoying unlimited content.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', icon: Monitor, title: 'Open Sarmax', desc: 'Visit sarmax on any device. No app to install, no account to create.' },
              { step: '02', icon: Film, title: 'Pick What You Love', desc: 'Browse Movies, Music or Sports. Search for anything — we have it all.' },
              { step: '03', icon: Play, title: 'Stream Instantly', desc: 'Click play and enjoy. Stream auto-starts in HD with zero waiting.' },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative p-6 rounded-2xl border border-border/50" style={{ background: 'hsl(220 18% 8%)' }}>
                <div className="text-[11px] font-black tracking-widest text-primary/40 mb-4 uppercase">{step}</div>
                <Icon className="w-8 h-8 text-primary mb-4" />
                <h3 className="font-display font-bold text-lg text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEVICE SECTION ── */}
      <section className="py-20 px-6 border-t border-border/30" style={{ background: 'hsl(220 18% 7%)' }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-display font-black text-3xl md:text-4xl text-foreground mb-3">Any Screen. Anywhere.</h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto">Sarmax is fully responsive. Whether you're on a 4K monitor or a phone, the experience is flawless.</p>
          <div className="flex items-center justify-center gap-8 flex-wrap">
            {[
              { icon: Monitor, label: 'Desktop', sub: 'Full cinematic experience' },
              { icon: Laptop, label: 'Laptop', sub: 'Work-from-anywhere streaming' },
              { icon: Smartphone, label: 'Mobile', sub: 'On the go, no quality loss' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center border border-border" style={{ background: 'hsl(220 18% 10%)' }}>
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="font-display font-bold text-foreground text-sm">{label}</p>
                  <p className="text-muted-foreground text-[11px]">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-10 md:p-14 rounded-3xl relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, hsl(220 18% 10%) 0%, hsl(220 18% 8%) 100%)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(250,200,50,0.06) 0%, transparent 60%)' }} />
            <div className="relative">
              <p className="text-primary font-semibold text-sm mb-3 uppercase tracking-widest">Ready to start?</p>
              <h2 className="font-display font-black text-4xl md:text-5xl text-foreground mb-5">
                Start streaming for<br /><span className="text-gradient">free, right now.</span>
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">No credit card. No email. No commitment. Just click below and start watching in seconds.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link to="/movies" className="btn-primary w-full sm:w-auto justify-center">
                  <Film className="w-4 h-4" /> Browse Movies
                </Link>
                <Link to="/sports" className="btn-secondary w-full sm:w-auto justify-center">
                  <Tv2 className="w-4 h-4" /> Watch Live Sports
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border/30 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2.5 mb-3">
                <img src={sarmaxLogo} alt="Sarmax" className="h-7 w-7" />
                <span className="font-display font-bold text-foreground">SARMAX</span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
                A free streaming search engine. We index publicly available media. We don't host any content.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">Streaming</h4>
              <ul className="space-y-2">
                {[['Movies & TV', '/movies'], ['TV Shows', '/tv'], ['Music', '/music'], ['Sports Live', '/sports']].map(([n, p]) => (
                  <li key={p}><Link to={p} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{n}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">Browse</h4>
              <ul className="space-y-2">
                {[['Search', '/search'], ['Movies', '/movies/browse'], ['TV Shows', '/tv'], ['Live Sports', '/sports']].map(([n, p]) => (
                  <li key={p}><Link to={p} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{n}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground text-sm mb-3">Legal</h4>
              <ul className="space-y-2">
                {[['Terms of Service', '/terms'], ['Privacy Policy', '/privacy'], ['DMCA', '/dmca']].map(([n, p]) => (
                  <li key={p}><Link to={p} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{n}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-border/30 pt-6 space-y-2 text-center">
            <p className="text-[11px] text-muted-foreground/50 max-w-2xl mx-auto leading-relaxed">
              <strong className="text-foreground/40">Disclaimer:</strong> SARMAX does not host, store or upload any video or audio files. All content is provided by third-party sources. SARMAX acts as a search engine indexing publicly available links. For DMCA concerns, see our <Link to="/dmca" className="text-primary/60 hover:text-primary transition-colors">DMCA page</Link>.
            </p>
            <p className="text-[11px] text-muted-foreground/30">© {new Date().getFullYear()} SARMAX. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
