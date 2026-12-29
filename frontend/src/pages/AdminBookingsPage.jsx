import { useState, useEffect } from 'react';
import { Calendar, MapPin, ArrowLeft, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import { bookingApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    bookingApi
      .list()
      .then((res) => setBookings(res.data || []))
      .catch(() => setError('Failed to fetch bookings.'))
      .finally(() => setLoading(false));
  }, [isAdmin, navigate]);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1280px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink dark:text-night-muted">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to admin console
        </Link>
        <h1 className="mt-3 font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
          Bookings management
        </h1>
        <p className="mt-1 text-sm text-ink-muted dark:text-night-muted">
          Monitor hotel reservations across CityExplorer.
        </p>

        {error && (
          <div className="mt-6 flex items-center gap-2 rounded-[14px] border border-clay/30 bg-clay-light px-4 py-3 text-sm text-clay-deep">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="mt-8 overflow-x-auto rounded-[20px] border border-sand bg-white shadow-soft dark:border-night-border dark:bg-night-surface">
          {loading ? (
            <p className="p-10 text-center text-sm text-ink-muted dark:text-night-muted">Loading bookings…</p>
          ) : bookings.length === 0 ? (
            <p className="p-10 text-center text-sm text-ink-muted dark:text-night-muted">No bookings found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sand bg-canvas/70 text-xs font-medium text-ink-muted dark:border-night-border dark:bg-night-elevated dark:text-night-muted">
                <tr>
                  <th className="px-5 py-3.5">Guest</th>
                  <th className="px-5 py-3.5">Hotel</th>
                  <th className="px-5 py-3.5">Dates</th>
                  <th className="px-5 py-3.5">Guests</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70 dark:divide-night-border">
                {bookings.map((b) => {
                  const guestName = b.userName || b.user?.name || 'Traveler';
                  const hotelName = b.hotel?.name || b.hotelName || 'Hotel stay';
                  const city = b.hotel?.cityName || b.hotel?.city || '';
                  const isCancelled = b.status === 'cancelled';

                  return (
                    <tr key={b._id} className="hover:bg-canvas/40 dark:hover:bg-night-elevated/40">
                      <td className="px-5 py-4 font-medium text-ink dark:text-night-text">{guestName}</td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-ink dark:text-night-text">{hotelName}</p>
                        {city && (
                          <p className="flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
                            <MapPin className="h-3 w-3 text-clay" />
                            {city}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-muted tabular-nums dark:text-night-muted">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(b.checkInDate)} – {formatDate(b.checkOutDate)}
                        </span>
                      </td>
                      <td className="px-5 py-4 tabular-nums text-ink dark:text-night-text">
                        {b.guests || b.numberOfRooms || 1}
                      </td>
                      <td className="px-5 py-4 font-medium tabular-nums text-ink dark:text-night-text">
                        ₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                            isCancelled
                              ? 'bg-clay-light text-clay-deep'
                              : 'bg-forest-light text-forest'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
