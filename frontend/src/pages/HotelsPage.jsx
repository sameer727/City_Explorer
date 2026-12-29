import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Star, X, Users, CheckCircle2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import SearchBar from '../components/SearchBar';
import FilterChips from '../components/FilterChips';
import SkeletonCard from '../components/SkeletonCard';
import { bookingApi, hotelApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TOP_CITIES = ['All', 'Mumbai', 'Delhi', 'Jaipur', 'Udaipur', 'Mysuru', 'Munnar', 'Manali', 'Leh Ladakh'];

export default function HotelsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoggedIn } = useAuth();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [cityChip, setCityChip] = useState('All');
  const [bookingModal, setBookingModal] = useState({ isOpen: false, hotel: null });
  const [bookingStatus, setBookingStatus] = useState('idle');
  const [bookingForm, setBookingForm] = useState({ checkInDate: '', checkOutDate: '', guests: 2 });
  const [bookingError, setBookingError] = useState('');
  const [hotels, setHotels] = useState([]);
  const [hotelLoading, setHotelLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setBookingModal({ isOpen: false, hotel: null });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setHotelLoading(true);
    hotelApi
      .list()
      .then((res) => setHotels(res.data || []))
      .catch(() => setHotels([]))
      .finally(() => setHotelLoading(false));
  }, []);

  const getHotelCity = (h) => h.cityName || h.city || '';

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotels.filter((h) => {
      const city = getHotelCity(h);
      const byCity = cityChip === 'All' || city.toLowerCase() === cityChip.toLowerCase();
      const bySearch =
        !q ||
        city.toLowerCase().includes(q) ||
        (h.location || '').toLowerCase().includes(q) ||
        (h.name || '').toLowerCase().includes(q);
      return byCity && bySearch;
    });
  }, [searchQuery, cityChip, hotels]);

  const handleBookClick = (hotel) => {
    setBookingModal({ isOpen: true, hotel });
    setBookingStatus('idle');
    setBookingError('');
    setBookingForm({ checkInDate: '', checkOutDate: '', guests: 2 });
  };

  const calculatedNights = useMemo(() => {
    if (!bookingForm.checkInDate || !bookingForm.checkOutDate) return 0;
    const diff = new Date(bookingForm.checkOutDate) - new Date(bookingForm.checkInDate);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [bookingForm.checkInDate, bookingForm.checkOutDate]);

  const estimatedTotal = bookingModal.hotel && calculatedNights > 0
    ? bookingModal.hotel.price * calculatedNights
    : 0;

  const confirmBooking = async () => {
    if (!isLoggedIn) {
      toast.info('Please sign in to reserve a stay.');
      setBookingModal({ isOpen: false, hotel: null });
      navigate('/login');
      return;
    }

    if (!bookingForm.checkInDate || !bookingForm.checkOutDate) {
      setBookingError('Please select both check-in and check-out dates.');
      return;
    }

    if (calculatedNights <= 0) {
      setBookingError('Check-out date must be at least 1 night after check-in.');
      return;
    }

    setBookingStatus('processing');
    setBookingError('');
    try {
      await bookingApi.create({
        hotel: {
          _id: bookingModal.hotel._id || bookingModal.hotel.id,
          name: bookingModal.hotel.name,
          cityName: getHotelCity(bookingModal.hotel),
          location: bookingModal.hotel.location,
          price: bookingModal.hotel.price,
          imageUrl: bookingModal.hotel.imageUrl
        },
        checkInDate: bookingForm.checkInDate,
        checkOutDate: bookingForm.checkOutDate,
        guests: Number(bookingForm.guests) || 1,
        totalPrice: estimatedTotal
      });
      setBookingStatus('success');
      toast.success(`Reserved ${bookingModal.hotel.name}.`);
    } catch (err) {
      setBookingStatus('idle');
      const msg = err.response?.data?.message || 'Booking failed. Please check your dates and sign in again.';
      setBookingError(msg);
      toast.error(msg);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1440px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-8 dark:border-night-border">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-3xl font-normal text-ink sm:text-5xl dark:text-night-text">
                Curated stays
              </h1>
              <p className="mt-2 max-w-[54ch] text-sm text-ink-muted dark:text-night-muted">
                Heritage palaces, hillside retreats, and city sanctuaries close to iconic landmarks.
              </p>
            </div>
            <SearchBar
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                if (val) setCityChip('All');
              }}
              placeholder="Search by hotel, area, or city..."
              className="w-full lg:max-w-sm"
              ariaLabel="Search hotels"
            />
          </div>

          <div className="mt-6">
            <FilterChips
              options={TOP_CITIES}
              value={cityChip}
              onChange={(val) => {
                setCityChip(val);
                setSearchQuery('');
              }}
            />
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {hotelLoading ? (
            Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          ) : filteredHotels.length > 0 ? (
            filteredHotels.map((h) => (
              <article
                key={h._id || h.id}
                className="editorial-card editorial-card-interactive group flex flex-col justify-between overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-sand-soft">
                  <img
                    src={h.imageUrl?.startsWith('http') ? h.imageUrl : `http://localhost:5000${h.imageUrl}`}
                    alt={h.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-3 top-3 rounded-full bg-white/92 px-2.5 py-1 text-xs font-medium text-ink shadow-soft backdrop-blur-sm tabular-nums">
                    ₹{Number(h.price).toLocaleString('en-IN')}<span className="text-[10px] text-ink-muted">/night</span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-1 font-display text-lg font-medium text-ink dark:text-night-text">
                        {h.name}
                      </h3>
                      {h.rating && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink tabular-nums dark:text-night-text">
                          <Star className="h-3.5 w-3.5 fill-mustard text-mustard" />
                          {h.rating}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-clay" />
                      <span className="line-clamp-1">{h.location}, {getHotelCity(h)}</span>
                    </p>
                    {h.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
                        {h.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookClick(h)}
                    className="btn-primary mt-5 w-full py-2.5 text-xs"
                  >
                    Reserve stay
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full rounded-[20px] border border-dashed border-sand bg-white/60 px-6 py-14 text-center dark:border-night-border dark:bg-night-surface">
              <p className="font-display text-xl text-ink dark:text-night-text">
                No hotels found matching your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCityChip('All');
                }}
                className="btn-secondary mt-4 px-4 py-2 text-xs"
              >
                Show all stays
              </button>
            </div>
          )}
        </div>

        {/* Booking Dialog */}
        <AnimatePresence>
          {bookingModal.isOpen && bookingModal.hotel && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
              onClick={() => setBookingModal({ isOpen: false, hotel: null })}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`Reserve ${bookingModal.hotel.name}`}
                initial={{ scale: 0.96, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 6 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md overflow-hidden rounded-[22px] border border-sand bg-white text-left shadow-elevated dark:border-night-border dark:bg-night-surface"
              >
                {bookingStatus === 'success' ? (
                  <div className="p-8 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-forest dark:text-sage" strokeWidth={1.6} />
                    <h3 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                      Reservation confirmed
                    </h3>
                    <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                      Your {calculatedNights}-night stay at <strong className="text-ink dark:text-night-text">{bookingModal.hotel.name}</strong> is saved.
                    </p>
                    <div className="mt-6 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingModal({ isOpen: false, hotel: null });
                          navigate('/my-bookings');
                        }}
                        className="btn-primary flex-1 text-xs"
                      >
                        View bookings
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingModal({ isOpen: false, hotel: null })}
                        className="btn-secondary flex-1 text-xs"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3 border-b border-sand px-6 py-4 dark:border-night-border">
                      <div>
                        <h3 className="font-display text-xl font-medium text-ink dark:text-night-text">
                          {bookingModal.hotel.name}
                        </h3>
                        <p className="text-xs text-ink-muted dark:text-night-muted">
                          {getHotelCity(bookingModal.hotel)} · ₹{Number(bookingModal.hotel.price).toLocaleString('en-IN')}/night
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Close booking dialog"
                        onClick={() => setBookingModal({ isOpen: false, hotel: null })}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-sand-soft dark:hover:bg-night-elevated"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-4 p-6">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="booking-checkin" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                            Check-in
                          </label>
                          <input
                            id="booking-checkin"
                            type="date"
                            min={today}
                            value={bookingForm.checkInDate}
                            onChange={(e) => setBookingForm((prev) => ({ ...prev, checkInDate: e.target.value }))}
                            className="editorial-input py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="booking-checkout" className="mb-1.5 block text-xs font-medium text-ink-muted dark:text-night-muted">
                            Check-out
                          </label>
                          <input
                            id="booking-checkout"
                            type="date"
                            min={bookingForm.checkInDate || today}
                            value={bookingForm.checkOutDate}
                            onChange={(e) => setBookingForm((prev) => ({ ...prev, checkOutDate: e.target.value }))}
                            className="editorial-input py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="booking-guests" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted dark:text-night-muted">
                          <Users className="h-3.5 w-3.5" />
                          Guests
                        </label>
                        <select
                          id="booking-guests"
                          value={bookingForm.guests}
                          onChange={(e) => setBookingForm((prev) => ({ ...prev, guests: Number(e.target.value) }))}
                          className="editorial-input py-2 text-xs"
                        >
                          {[1, 2, 3, 4, 5, 6].map((g) => (
                            <option key={g} value={g}>{g} {g === 1 ? 'guest' : 'guests'}</option>
                          ))}
                        </select>
                      </div>

                      {calculatedNights > 0 && (
                        <div className="flex items-center justify-between rounded-[14px] border border-sand bg-canvas px-4 py-3 text-sm tabular-nums dark:border-night-border dark:bg-night-elevated">
                          <span className="text-ink-muted dark:text-night-muted">
                            {calculatedNights} {calculatedNights === 1 ? 'night' : 'nights'} × ₹{Number(bookingModal.hotel.price).toLocaleString('en-IN')}
                          </span>
                          <span className="font-display text-lg font-medium text-ink dark:text-night-text">
                            ₹{estimatedTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      {bookingError && (
                        <p role="alert" className="rounded-[10px] border border-clay/30 bg-clay-light px-3 py-2 text-xs text-clay-deep">
                          {bookingError}
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={bookingStatus === 'processing'}
                        onClick={confirmBooking}
                        className="btn-primary w-full py-3"
                      >
                        {bookingStatus === 'processing' ? 'Confirming…' : 'Confirm reservation'}
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
