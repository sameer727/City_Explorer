import { useState, useEffect } from 'react';
import { LayoutDashboard, Hotel, Mail, Calendar, Eye, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { bookingApi, messageApi, hotelApi } from '../lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ bookings: 0, messages: 0, hotels: 0 });
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    const fetchStats = async () => {
      try {
        const [bookingsRes, messagesRes, hotelsRes] = await Promise.all([
          bookingApi.list().catch(() => ({ data: [] })),
          messageApi.list().catch(() => ({ data: [] })),
          hotelApi.list().catch(() => ({ data: [] }))
        ]);

        setStats({
          bookings: bookingsRes.data?.length || 0,
          messages: messagesRes.data?.length || 0,
          hotels: hotelsRes.data?.length || 0
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  const adminFeatures = [
    {
      id: 'hotels',
      title: 'Hotel Management',
      description: 'Add, edit, and manage hotels with images and pricing.',
      icon: Hotel,
      link: '/admin/hotels',
      badgeBg: 'bg-cartoon-blue',
      count: stats.hotels
    },
    {
      id: 'messages',
      title: 'Traveler Messages',
      description: 'Read and follow up on Contact Us inquiries.',
      icon: Mail,
      link: '/admin/messages',
      badgeBg: 'bg-cartoon-mint text-[#1E1B4B]',
      count: stats.messages
    },
    {
      id: 'bookings',
      title: 'Bookings Monitor',
      description: 'Track hotel reservations, guest counts, and status.',
      icon: Calendar,
      link: '/admin/bookings',
      badgeBg: 'bg-cartoon-purple',
      count: stats.bookings
    }
  ];

  const quickStats = [
    { label: 'Total Hotels', value: stats.hotels, icon: Hotel, bg: 'bg-cartoon-blueSoft', iconColor: 'text-sky-700' },
    { label: 'Total Bookings', value: stats.bookings, icon: Calendar, bg: 'bg-cartoon-purpleSoft', iconColor: 'text-purple-700' },
    { label: 'Messages', value: stats.messages, icon: Mail, bg: 'bg-cartoon-mintSoft', iconColor: 'text-emerald-700' }
  ];

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl py-4 text-left">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-cartoon-yellow p-3 text-[#1E1B4B] border-2 border-[#1E1B4B] shadow-claySm">
              <LayoutDashboard className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1E1B4B] dark:text-white flex items-center gap-2">
                Admin Control Center <Sparkles className="h-6 w-6 text-cartoon-yellow" />
              </h1>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Manage hotels, bookings, and traveler inquiries
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        {!loading && (
          <div className="mb-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-[2rem] border-3 border-[#1E1B4B] bg-white p-6 shadow-clay dark:bg-slate-950"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {stat.label}
                      </p>
                      <p className="mt-2 font-display text-4xl font-black text-[#1E1B4B] dark:text-white tabular-nums">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl ${stat.bg} border-2 border-[#1E1B4B] flex items-center justify-center`}>
                      <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Admin Features Grid */}
        <div>
          <h2 className="mb-5 font-display text-2xl font-black text-[#1E1B4B] dark:text-white">
            Management Modules
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {adminFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.id}
                  to={feature.link}
                  className="group overflow-hidden rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white p-6 shadow-clay cartoon-card dark:bg-slate-950 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`${feature.badgeBg} rounded-2xl p-3 text-white border-2 border-[#1E1B4B]`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-cartoon-yellowSoft border-2 border-[#1E1B4B] px-3 py-1 font-display text-xs font-black text-[#1E1B4B] tabular-nums">
                        {feature.count}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-black text-[#1E1B4B] dark:text-white group-hover:text-cartoon-pink transition">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t-2 border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-display font-black text-cartoon-pink">
                    <span>Open Module</span>
                    <Eye className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
