import { useState, useEffect } from 'react';
import { Calendar, User, MapPin, AlertCircle, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { bookingApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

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
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const { data } = await bookingApi.list();
        setBookings(data || []);
        setError('');
      } catch {
        setError('Failed to fetch bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [isAdmin, navigate]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-cartoon-mintSoft text-emerald-800';
      case 'cancelled':
        return 'bg-rose-100 text-rose-700';
      case 'pending':
        return 'bg-cartoon-yellowSoft text-amber-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-3.5 w-3.5" />;
      case 'cancelled':
        return <AlertCircle className="h-3.5 w-3.5" />;
      case 'pending':
        return <Clock className="h-3.5 w-3.5" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isAdmin) return null;

  return (
    <PageTransition>
      <div className="mx-auto max-w-7xl py-4 text-left">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-display font-black text-cartoon-pink hover:underline mb-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Center
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1E1B4B] dark:text-white">
              Bookings Management 💼
            </h1>
            <p className="mt-1 text-xs font-bold text-slate-500 dark:text-slate-400">
              Monitor all hotel reservations across CityExplorer
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex gap-3 rounded-2xl border-2 border-[#1E1B4B] bg-rose-50 p-4 dark:bg-rose-950/30">
            <AlertCircle className="h-5 w-5 text-rose-600" />
            <p className="text-xs font-bold text-rose-700 dark:text-rose-300">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center rounded-[2rem] border-3 border-[#1E1B4B] bg-white dark:bg-slate-950 font-display font-bold text-slate-500">
            Loading bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-[2rem] border-3 border-[#1E1B4B] bg-white p-10 text-center dark:bg-slate-950 shadow-soft">
            <p className="font-display font-black text-lg text-[#1E1B4B] dark:text-white">No bookings found yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[2rem] border-4 border-[#1E1B4B] bg-white dark:bg-slate-950 shadow-clay">
            <table className="w-full text-left">
              <thead className="border-b-3 border-[#1E1B4B] bg-[#EEF2FF] dark:bg-slate-900">
                <tr>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Guest</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Hotel</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Check-in</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Check-out</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Guests</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Total</th>
                  <th className="px-5 py-3.5 font-display text-xs font-black uppercase text-[#1E1B4B] dark:text-white">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-slate-100 dark:divide-slate-800 text-xs font-bold">
                {bookings.map((booking) => {
                  const guestName = booking.userName || booking.user?.name || 'Traveler';
                  const guestEmail = booking.userEmail || booking.user?.email || '';
                  const hotelName = booking.hotel?.name || booking.hotelName || 'Hotel Stay';
                  const hotelCity = booking.hotel?.cityName || booking.hotel?.city || '';
                  const guestsCount = booking.guests || booking.numberOfRooms || 1;

                  return (
                    <tr key={booking._id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-cartoon-pink shrink-0" />
                          <div>
                            <p className="font-black text-[#1E1B4B] dark:text-white">{guestName}</p>
                            {guestEmail && <p className="text-[11px] text-slate-500">{guestEmail}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-cartoon-blue shrink-0" />
                          <div>
                            <p className="font-black text-[#1E1B4B] dark:text-white">{hotelName}</p>
                            {hotelCity && <p className="text-[11px] text-slate-500">{hotelCity}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatDate(booking.checkInDate)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300 tabular-nums">
                        {formatDate(booking.checkOutDate)}
                      </td>
                      <td className="px-5 py-4 text-[#1E1B4B] dark:text-white tabular-nums">
                        {guestsCount}
                      </td>
                      <td className="px-5 py-4 font-display font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                        ₹{Number(booking.totalPrice || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B4B] px-3 py-1 font-display text-[10px] font-black uppercase ${getStatusColor(
                            booking.status
                          )}`}
                        >
                          {getStatusIcon(booking.status)}
                          <span>{booking.status}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Summary */}
        {bookings.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3 tabular-nums">
            <div className="rounded-[2rem] border-3 border-[#1E1B4B] bg-white p-5 dark:bg-slate-950 shadow-soft">
              <p className="text-xs font-black uppercase text-slate-500">Total Bookings</p>
              <p className="mt-1 font-display text-3xl font-black text-[#1E1B4B] dark:text-white">{bookings.length}</p>
            </div>
            <div className="rounded-[2rem] border-3 border-[#1E1B4B] bg-cartoon-mintSoft p-5 shadow-soft">
              <p className="text-xs font-black uppercase text-emerald-800">Confirmed</p>
              <p className="mt-1 font-display text-3xl font-black text-emerald-700">
                {bookings.filter((b) => b.status === 'confirmed').length}
              </p>
            </div>
            <div className="rounded-[2rem] border-3 border-[#1E1B4B] bg-rose-50 p-5 shadow-soft">
              <p className="text-xs font-black uppercase text-rose-700">Cancelled</p>
              <p className="mt-1 font-display text-3xl font-black text-rose-600">
                {bookings.filter((b) => b.status === 'cancelled').length}
              </p>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
