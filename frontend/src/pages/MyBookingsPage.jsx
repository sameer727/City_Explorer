import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ticket, MapPin, X, Sparkles, Users } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SkeletonCard from '../components/SkeletonCard';
import { bookingApi } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    bookingApi
      .list()
      .then((res) => setBookings(res.data || []))
      .catch(() => {
        setBookings([]);
        toast.error('Could not load bookings.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await bookingApi.cancel(id);
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b))
      );
      setConfirmCancelId(null);
      toast.info('Booking cancelled.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <PageTransition>
      <div className="text-left my-2">
        <div className="mb-6">
          <span className="text-xs font-black uppercase tracking-wider text-cartoon-pink">
            Active Trips & Stays 💼✨
          </span>
          <h1 className="font-display text-4xl font-black text-[#1E1B4B] dark:text-white mt-1 flex items-center gap-2">
            My Bookings <Sparkles className="h-6 w-6 text-cartoon-yellow" />
          </h1>
        </div>

        <div className="space-y-4 my-6">
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : bookings.length > 0 ? (
            bookings.map((b) => {
              const isCancelled = b.status === 'cancelled';
              const isConfirming = confirmCancelId === b._id;

              return (
                <motion.div
                  key={b._id}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className={`p-5 rounded-[2.2rem] bg-white dark:bg-slate-950 border-3 border-[#1E1B4B] shadow-clay flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                    isCancelled ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-cartoon-yellow flex items-center justify-center text-2xl border-2 border-[#1E1B4B] overflow-hidden shrink-0">
                      {b.hotel?.imageUrl ? (
                        <img src={b.hotel.imageUrl} alt={b.hotel.name} className="w-full h-full object-cover" />
                      ) : (
                        '🏨'
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-black text-lg text-[#1E1B4B] dark:text-white">
                          {b.hotel?.name || 'Hotel Stay'}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-display font-black uppercase border border-[#1E1B4B] ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-cartoon-mintSoft text-emerald-800'
                          }`}
                        >
                          {b.status || 'confirmed'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-1 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-cartoon-pink" />
                          {b.hotel?.cityName || b.hotel?.city || 'India'}
                        </span>
                        <span>· {new Date(b.checkInDate).toLocaleDateString()} to {new Date(b.checkOutDate).toLocaleDateString()}</span>
                        {b.guests && (
                          <span className="inline-flex items-center gap-1">
                            · <Users className="h-3 w-3" /> {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center">
                    <span className="font-display font-black text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
                      ₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}
                    </span>

                    {!isCancelled && (
                      isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={cancellingId === b._id}
                            onClick={() => handleCancel(b._id)}
                            className="cartoon-btn px-3 py-1.5 rounded-full bg-rose-600 text-white font-display font-black text-[11px] border-2 border-[#1E1B4B]"
                          >
                            {cancellingId === b._id ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="cartoon-btn px-3 py-1.5 rounded-full bg-slate-100 text-[#1E1B4B] font-display font-black text-[11px] border-2 border-[#1E1B4B]"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(b._id)}
                          aria-label={`Cancel booking at ${b.hotel?.name || 'hotel'}`}
                          className="p-2 rounded-full bg-rose-100 text-rose-600 border-2 border-[#1E1B4B] hover:bg-rose-500 hover:text-white transition cartoon-btn"
                          title="Cancel Booking"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )
                    )}
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="py-16 px-6 text-center bg-white dark:bg-slate-950 rounded-[2.5rem] border-3 border-[#1E1B4B] shadow-soft">
              <Ticket className="h-12 w-12 text-cartoon-yellow mx-auto mb-3" />
              <h3 className="font-display font-black text-xl text-[#1E1B4B] dark:text-white">No active bookings yet! 💼</h3>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1 mb-5">
                Book hotels to start building your upcoming trip reservations.
              </p>
              <Link
                to="/hotels"
                className="cartoon-btn inline-flex items-center gap-2 rounded-full bg-cartoon-blue px-6 py-2.5 font-display text-xs font-black text-white border-2 border-[#1E1B4B] shadow-clayBlue"
              >
                Browse Hotels 🏨
              </Link>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
