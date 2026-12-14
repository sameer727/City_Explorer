import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Compass, Hotel, Ticket, Heart, MessageCircle, Sun, Moon, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// 3D Cartoon Avatars
const avatars = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80'
];

export default function MainLayout({ darkMode, setDarkMode }) {
  const { isLoggedIn, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { icon: Home, emoji: '🏠', label: 'Home', path: '/' },
    { icon: Compass, emoji: '🧭', label: 'Explore', path: '/explore' },
    { icon: Hotel, emoji: '🏨', label: 'Hotels', path: '/hotels' },
    ...(isLoggedIn ? [
      { icon: Ticket, emoji: '💼', label: 'My Bookings', path: '/my-bookings' },
      { icon: Heart, emoji: '💖', label: 'Favorites', path: '/favorites' }
    ] : []),
    { icon: MessageCircle, emoji: '✉️', label: 'Contact', path: '/contact' }
  ];

  return (
    <div className="h-screen w-screen bg-[#F8FAFC] dark:bg-slate-900 flex flex-col font-sans overflow-hidden">
      
      {/* 1. Full-Width Clean Header Bar */}
      <header className="bg-[#1E1B4B] text-white px-4 sm:px-8 py-3.5 flex items-center justify-between border-b-4 border-[#312E81] shrink-0 z-20 shadow-md gap-4">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-cartoon-yellow flex items-center justify-center text-[#1E1B4B] font-black text-xl font-display shadow-claySm border-2 border-[#1E1B4B] group-hover:rotate-6 transition-transform">
            C
          </div>
          <div className="flex flex-col text-left">
            <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-1.5 leading-none">
              CityExplorer <Sparkles className="h-4 w-4 text-cartoon-yellow" />
            </span>
            <span className="text-[9px] uppercase font-black text-cartoon-pink tracking-widest leading-none mt-1">
              Cartoon DEI Travel 🌍
            </span>
          </div>
        </Link>

        {/* Top Responsive Navigation Bar */}
        <nav className="flex items-center gap-2 bg-[#312E81]/60 p-1.5 rounded-full border-2 border-indigo-900/60 overflow-x-auto scrollbar-none max-w-full">
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold font-display transition-all cartoon-btn shrink-0 ${
                  active
                    ? 'bg-cartoon-pink text-white shadow-clayPink border-2 border-[#1E1B4B] -translate-y-0.5'
                    : 'text-indigo-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="text-sm">{item.emoji}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
          {isLoggedIn && user?.isAdmin && (
            <Link
              to="/admin"
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold font-display transition-all cartoon-btn shrink-0 ${
                isActive('/admin')
                  ? 'bg-cartoon-yellow text-[#1E1B4B] shadow-clayYellow border-2 border-[#1E1B4B]'
                  : 'text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}
        </nav>

        {/* User Profile & Theme Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-cartoon-purple/20 text-cartoon-yellow hover:bg-cartoon-purple/40 border-2 border-indigo-900 flex items-center justify-center transition-all cartoon-btn"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="h-5 w-5 text-amber-300" /> : <Moon className="h-5 w-5 text-sky-300" />}
          </button>

          {isLoggedIn ? (
            <div className="flex items-center gap-2 sm:gap-3 bg-[#312E81]/80 px-2.5 sm:px-3.5 py-1.5 rounded-full border-2 border-indigo-900">
              <img
                src={avatars[0]}
                alt="Avatar"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-cartoon-yellow object-cover shadow-sm"
              />
              <div className="hidden md:flex flex-col text-left pr-1">
                <span className="text-xs font-extrabold font-display text-white leading-tight truncate max-w-[110px]">
                  {user?.name || 'Explorer'}
                </span>
                <span className="text-[9px] font-bold text-cartoon-pink leading-tight">
                  Ready to Travel ✈️
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="w-7 h-7 rounded-full bg-rose-500/30 text-rose-300 hover:bg-rose-600 hover:text-white flex items-center justify-center transition"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="cartoon-btn px-4 sm:px-6 py-2 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs shadow-clayYellow border-2 border-[#1E1B4B]"
            >
              Sign In 🚀
            </Link>
          )}
        </div>
      </header>

      {/* 2. Full-Width Content Canvas */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#F8FAFC] dark:bg-slate-900 relative w-full">
        <Outlet />
      </main>

    </div>
  );
}
