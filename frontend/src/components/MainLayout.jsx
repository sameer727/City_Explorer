import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Compass, Sun, Moon, LogOut, ShieldCheck, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function MainLayout({ darkMode, setDarkMode }) {
  const { isLoggedIn, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isSplitExplore = location.pathname === '/explore';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navItems = [
    { label: 'Explore', to: '/explore', match: (p, s) => p === '/explore' && !s.includes('tab=tools') && !s.includes('view=map') },
    { label: 'Discover', to: '/', match: (p) => p === '/' },
    { label: 'Map', to: '/explore?view=map', match: (p, s) => p === '/explore' && s.includes('view=map') },
    { label: 'Hotels', to: '/hotels', match: (p) => p.startsWith('/hotels') },
    { label: 'Saved Places', to: '/favorites', match: (p) => p.startsWith('/favorites') },
    { label: 'My Trips', to: '/trips', match: (p) => p.startsWith('/trips') || p.startsWith('/my-bookings') }
  ];

  const initials = (user?.name || 'E')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink dark:bg-night-bg dark:text-night-text">
      {/* Sticky Minimalist Header */}
      <header className="sticky top-0 z-40 h-[72px] border-b border-sand bg-canvas/95 backdrop-blur-md dark:border-night-border dark:bg-night-bg/95">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-forest text-white shadow-soft">
              <Compass className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <span className="font-display text-lg font-semibold tracking-[0.04em] text-ink dark:text-night-text">
              CITYEXPLORER
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = item.match(location.pathname, location.search);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`rounded-[10px] px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-forest-light text-forest dark:bg-night-elevated dark:text-mustard'
                      : 'text-ink-muted hover:bg-sand-soft/70 hover:text-ink dark:text-night-muted dark:hover:bg-night-surface dark:hover:text-night-text'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {isLoggedIn && user?.isAdmin && (
              <Link
                to="/admin"
                className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-sm font-medium transition-colors ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-mustard-light text-ink dark:bg-night-elevated dark:text-mustard'
                    : 'text-ink-muted hover:bg-sand-soft/70 hover:text-ink dark:text-night-muted'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-sand bg-white text-ink-muted transition hover:border-sand-strong hover:text-ink dark:border-night-border dark:bg-night-surface dark:text-night-muted dark:hover:text-night-text"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isLoggedIn ? (
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex items-center gap-2 rounded-full border border-sand bg-white py-1 pl-1 pr-3 dark:border-night-border dark:bg-night-surface">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white">
                    {initials}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-medium text-ink dark:text-night-text">
                    {user?.name || 'Explorer'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-sand bg-white text-ink-muted transition hover:border-clay/50 hover:text-clay-deep dark:border-night-border dark:bg-night-surface dark:text-night-muted"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary hidden px-4 py-2 text-xs sm:inline-flex">
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-sand bg-white text-ink lg:hidden dark:border-night-border dark:bg-night-surface dark:text-night-text"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              aria-label="Mobile navigation"
              className="border-b border-sand bg-canvas px-4 pb-5 pt-3 shadow-elevated lg:hidden dark:border-night-border dark:bg-night-bg"
            >
              <div className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active = item.match(location.pathname, location.search);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-[12px] px-4 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-forest text-white'
                          : 'text-ink hover:bg-sand-soft dark:text-night-text dark:hover:bg-night-surface'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[12px] px-4 py-2.5 text-sm font-medium text-ink hover:bg-sand-soft dark:text-night-text dark:hover:bg-night-surface"
                >
                  Contact
                </Link>
                {isLoggedIn && user?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-[12px] px-4 py-2.5 text-sm font-medium text-forest hover:bg-forest-light dark:text-mustard dark:hover:bg-night-surface"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>

              <div className="mt-4 border-t border-sand pt-4 dark:border-night-border">
                {isLoggedIn ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink dark:text-night-text">
                      {user?.name || 'Explorer'}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Editorial Footer (hidden on split-screen Explore so the map fills the viewport) */}
      {!isSplitExplore && (
        <footer className="mt-20 border-t border-sand bg-white/60 dark:border-night-border dark:bg-night-surface/50">
          <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
            <div className="max-w-sm">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-forest text-white">
                  <Compass className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="font-display text-base font-semibold tracking-[0.04em] text-ink dark:text-night-text">
                  CITYEXPLORER
                </span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
                An editorial city discovery and trip-planning companion for curious travelers across India and beyond.
              </p>
            </div>

            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted dark:text-night-muted">
                Explore
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-ink dark:text-night-text">
                <li><Link to="/explore" className="hover:text-forest dark:hover:text-mustard">Cities &amp; Landmarks</Link></li>
                <li><Link to="/explore?view=map" className="hover:text-forest dark:hover:text-mustard">Interactive Map</Link></li>
                <li><Link to="/hotels" className="hover:text-forest dark:hover:text-mustard">Hotels &amp; Stays</Link></li>
                <li><Link to="/explore?tab=tools" className="hover:text-forest dark:hover:text-mustard">Travel Planning Tools</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted dark:text-night-muted">
                Your Account
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-ink dark:text-night-text">
                <li><Link to="/favorites" className="hover:text-forest dark:hover:text-mustard">Saved Places</Link></li>
                <li><Link to="/trips" className="hover:text-forest dark:hover:text-mustard">My Trips</Link></li>
                <li><Link to="/contact" className="hover:text-forest dark:hover:text-mustard">Contact Us</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-sand/70 py-5 text-center text-xs text-ink-subtle dark:border-night-border dark:text-night-muted">
            © {new Date().getFullYear()} CityExplorer — Crafted for thoughtful exploration.
          </div>
        </footer>
      )}
    </div>
  );
}
