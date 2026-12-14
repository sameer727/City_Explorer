import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Star, Search, X, Users, Sparkles } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import SkeletonCard from '../components/SkeletonCard';
import { bookingApi, hotelApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const fallbackHotels = [
  { _id: 'h1', name: 'The Taj Mahal Palace', cityName: 'Mumbai', location: 'Colaba, Gateway of India', rating: 4.9, price: 15000, imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'h2', name: 'Trident Nariman Point', cityName: 'Mumbai', location: 'Marine Drive', rating: 4.8, price: 12000, imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'h3', name: 'The Leela Palace', cityName: 'Delhi', location: 'Diplomatic Enclave', rating: 4.9, price: 18000, imageUrl: 'https://images.unsplash.com/photo-1542314831-c6a420325142?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'h4', name: 'ITC Maurya', cityName: 'Delhi', location: 'Sardar Patel Marg', rating: 4.7, price: 14000, imageUrl: 'https://images.unsplash.com/photo-1549294413-26f195200c16?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'h5', name: 'Rambagh Palace', cityName: 'Jaipur', location: 'Bhawani Singh Road', rating: 5.0, price: 25000, imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80' },
  { _id: 'h6', name: 'Fairmont Jaipur', cityName: 'Jaipur', location: 'Riico Area', rating: 4.8, price: 11000, imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80' }
];

export default function HotelsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoggedIn } = useAuth();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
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
    const fetchHotels = async () => {
      setHotelLoading(true);
      try {
        const res = await hotelApi.list();
        setHotels(res.data || []);
      } catch {
        setHotels(fallbackHotels);
      } finally {
        setHotelLoading(false);
      }
    };
    fetchHotels();
  }, []);

  const getHotelCity = (h) => h.cityName || h.city || '';

  const filteredHotels = useMemo(() => {
    const sourceHotels = hotels.length > 0 ? hotels : fallbackHotels;
    if (!searchQuery.trim()) return sourceHotels;
    const q = searchQuery.toLowerCase();
    return sourceHotels.filter((h) => {
      const city = getHotelCity(h).toLowerCase();
      return city.includes(q) || (h.location || '').toLowerCase().includes(q) || h.name.toLowerCase().includes(q);
    });
  }, [searchQuery, hotels]);

  const topCities = ['Mumbai', 'Delhi', 'Jaipur', 'Visakhapatnam', 'Udaipur', 'Hyderabad'];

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
      toast.info('Please sign in to reserve a hotel stay.');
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
      toast.success(`Booked ${bookingModal.hotel.name}!`);
    } catch (err) {
      setBookingStatus('idle');
      const msg = err.response?.data?.message || 'Booking failed. Please sign in and check your dates.';
      setBookingError(msg);
      toast.error(msg);
    }
  };

  return (
    <PageTransition>
      <div className="text-left my-2">
        {/* Title */}
        <div className="mb-6 text-center">
          <span className="text-xs font-black uppercase tracking-wider text-cartoon-pink">
            Premium Stays 🏨✨
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1E1B4B] dark:text-white mt-1 flex items-center justify-center gap-2">
            Find Your Cartoon Stay <Sparkles className="h-7 w-7 text-cartoon-yellow" />
          </h1>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2">
            Book top-rated hotels near iconic tourist destinations.
          </p>

          {/* Search Box */}
          <div className="mx-auto mt-6 max-w-xl">
            <div className="relative flex items-center bg-white rounded-full border-3 border-[#1E1B4B] shadow-clay font-bold p-1">
              <Search className="h-4 w-4 text-slate-400 ml-4 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hotel name, landmark, or city..."
                aria-label="Search hotels"
                className="w-full bg-transparent px-3 py-2 text-xs font-bold text-[#1E1B4B] focus:outline-none"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {topCities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSearchQuery(city)}
                className={`cartoon-btn px-4 py-1.5 rounded-full font-display text-xs font-black border-2 border-[#1E1B4B] ${
                  searchQuery.toLowerCase() === city.toLowerCase()
                    ? 'bg-cartoon-pink text-white shadow-clayPink'
                    : 'bg-white text-[#1E1B4B] hover:bg-cartoon-yellowSoft'
                }`}
              >
                {city}
              </button>
            ))}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="cartoon-btn px-4 py-1.5 rounded-full font-display text-xs font-black bg-slate-200 text-[#1E1B4B] border-2 border-[#1E1B4B]"
              >
                Clear ✕
              </button>
            )}
          </div>
        </div>

        {/* Hotels Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 my-8">
          {hotelLoading ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          ) : filteredHotels.length > 0 ? (
            filteredHotels.map((h) => (
              <motion.article
                key={h._id || h.id}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="group relative overflow-hidden rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white dark:bg-slate-950 shadow-clay cartoon-card flex flex-col justify-between"
              >
                <div className="relative h-44 overflow-hidden border-b-4 border-[#1E1B4B]">
                  <img
                    src={h.imageUrl?.startsWith('http') ? h.imageUrl : `http://localhost:5000${h.imageUrl}`}
                    alt={h.name}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                  />
                  <div className="absolute right-3 top-3 rounded-full border-2 border-[#1E1B4B] bg-cartoon-yellow px-3 py-1 font-display text-xs font-black text-[#1E1B4B] shadow-sm tabular-nums">
                    ₹{Number(h.price).toLocaleString('en-IN')}<span className="text-[10px]">/night</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h3 className="font-display font-black text-base text-[#1E1B4B] dark:text-white line-clamp-1">
                        {h.name}
                      </h3>
                      <span className="flex items-center gap-0.5 font-display text-xs font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300 shrink-0 tabular-nums">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {h.rating}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 text-cartoon-pink shrink-0" /> {h.location}, {getHotelCity(h)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookClick(h)}
                    className="mt-4 w-full py-2.5 rounded-2xl bg-cartoon-blue text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayBlue cartoon-btn"
                  >
                    Book Stay Now 🏨
                  </button>
                </div>
              </motion.article>
            ))
          ) : (
            <div className="col-span-full py-12 text-center bg-white dark:bg-slate-950 rounded-[2.2rem] border-3 border-[#1E1B4B]">
              <p className="font-display font-black text-base text-[#1E1B4B] dark:text-white">
                No hotels found matching "{searchQuery}"
              </p>
            </div>
          )}
        </div>

        {/* Cartoon Booking Modal */}
        <AnimatePresence>
          {bookingModal.isOpen && bookingModal.hotel && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setBookingModal({ isOpen: false, hotel: null })}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`Book stay at ${bookingModal.hotel.name}`}
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white dark:bg-slate-950 rounded-3xl border-4 border-[#1E1B4B] shadow-clay overflow-hidden text-left"
              >
                {bookingStatus === 'success' ? (
                  <div className="p-8 text-center font-display">
                    <div className="w-16 h-16 rounded-full bg-cartoon-mint text-white flex items-center justify-center text-3xl mx-auto mb-4 border-2 border-[#1E1B4B] shadow-clayMint">
                      🎉
                    </div>
                    <h3 className="text-2xl font-black text-[#1E1B4B] dark:text-white">Reservation Confirmed!</h3>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-300 mt-2">
                      Your {calculatedNights}-night stay at <strong>{bookingModal.hotel.name}</strong> is confirmed.
                    </p>
                    <div className="mt-6 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingModal({ isOpen: false, hotel: null });
                          navigate('/my-bookings');
                        }}
                        className="flex-1 py-3 rounded-2xl bg-cartoon-blue text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayBlue cartoon-btn"
                      >
                        View My Bookings 💼
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingModal({ isOpen: false, hotel: null })}
                        className="flex-1 py-3 rounded-2xl bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayYellow cartoon-btn"
                      >
                        Done 🚀
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-cartoon-purple p-5 text-white border-b-4 border-[#1E1B4B] flex items-center justify-between">
                      <h3 className="font-display font-black text-lg">Book Stay: {bookingModal.hotel.name}</h3>
                      <button
                        type="button"
                        aria-label="Close booking dialog"
                        onClick={() => setBookingModal({ isOpen: false, hotel: null })}
                        className="text-white hover:text-cartoon-yellow"
                      >
                        <X className="h-6 w-6" />
                      </button>
                    </div>
                    <div className="p-6 space-y-4 font-bold text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="booking-checkin" className="block text-slate-600 dark:text-slate-300 mb-1">Check-in Date</label>
                          <input
                            id="booking-checkin"
                            type="date"
                            min={today}
                            value={bookingForm.checkInDate}
                            onChange={(e) => setBookingForm((prev) => ({ ...prev, checkInDate: e.target.value }))}
                            className="w-full p-2.5 rounded-xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 dark:text-white font-bold"
                          />
                        </div>
                        <div>
                          <label htmlFor="booking-checkout" className="block text-slate-600 dark:text-slate-300 mb-1">Check-out Date</label>
                          <input
                            id="booking-checkout"
                            type="date"
                            min={bookingForm.checkInDate || today}
                            value={bookingForm.checkOutDate}
                            onChange={(e) => setBookingForm((prev) => ({ ...prev, checkOutDate: e.target.value }))}
                            className="w-full p-2.5 rounded-xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 dark:text-white font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="booking-guests" className="block text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-cartoon-pink" /> Number of Guests
                        </label>
                        <select
                          id="booking-guests"
                          value={bookingForm.guests}
                          onChange={(e) => setBookingForm((prev) => ({ ...prev, guests: Number(e.target.value) }))}
                          className="w-full p-2.5 rounded-xl border-2 border-[#1E1B4B] bg-slate-50 dark:bg-slate-900 dark:text-white font-bold"
                        >
                          {[1, 2, 3, 4, 5, 6].map((g) => (
                            <option key={g} value={g}>{g} {g === 1 ? 'Guest' : 'Guests'}</option>
                          ))}
                        </select>
                      </div>

                      {calculatedNights > 0 && (
                        <div className="p-3.5 rounded-2xl bg-cartoon-yellowSoft border-2 border-[#1E1B4B] flex items-center justify-between text-[#1E1B4B] tabular-nums">
                          <span>
                            {calculatedNights} {calculatedNights === 1 ? 'night' : 'nights'} × ₹{Number(bookingModal.hotel.price).toLocaleString('en-IN')}
                          </span>
                          <span className="font-display font-black text-base">
                            ₹{estimatedTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      {bookingError && <p role="alert" className="text-rose-600 font-bold">{bookingError}</p>}

                      <button
                        type="button"
                        disabled={bookingStatus === 'processing'}
                        onClick={confirmBooking}
                        className="w-full py-3 rounded-2xl bg-cartoon-pink text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink cartoon-btn disabled:opacity-60"
                      >
                        {bookingStatus === 'processing' ? 'Confirming Reservation...' : 'Confirm Stay Reservation 🏨'}
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
