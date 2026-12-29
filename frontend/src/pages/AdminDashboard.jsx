import { useState, useEffect } from 'react';
import { Hotel, Mail, Calendar, ArrowUpRight } from 'lucide-react';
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
    Promise.all([
      bookingApi.list().catch(() => ({ data: [] })),
      messageApi.list().catch(() => ({ data: [] })),
      hotelApi.list().catch(() => ({ data: [] }))
    ])
      .then(([b, m, h]) => {
        setStats({
          bookings: b.data?.length || 0,
          messages: m.data?.length || 0,
          hotels: h.data?.length || 0
        });
      })
      .finally(() => setLoading(false));
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  const modules = [
    {
      title: 'Hotel management',
      description: 'Add, edit, or remove curated stays and manage pricing and photos.',
      icon: Hotel,
      link: '/admin/hotels',
      count: stats.hotels
    },
    {
      title: 'Traveler messages',
      description: 'Review contact inquiries and respond to traveler questions.',
      icon: Mail,
      link: '/admin/messages',
      count: stats.messages
    },
    {
      title: 'Bookings monitor',
      description: 'Track hotel reservations, guests, dates, and status.',
      icon: Calendar,
      link: '/admin/bookings',
      count: stats.bookings
    }
  ];

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1280px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-6 dark:border-night-border">
          <h1 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
            Admin console
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
            Manage CityExplorer hotels, reservations, and inquiries.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.link}
                to={mod.link}
                className="editorial-card editorial-card-interactive group flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-sage-light text-forest dark:bg-night-elevated dark:text-mustard">
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                    <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-ink tabular-nums dark:bg-night-elevated dark:text-night-text">
                      {loading ? '—' : mod.count}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-normal text-ink dark:text-night-text">
                    {mod.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
                    {mod.description}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-forest dark:text-sage">
                  Open module
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}
