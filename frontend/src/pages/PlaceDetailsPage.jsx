import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudSun, Clock3, Heart, Loader2, MapPinned, Star, Ticket, Wind, X, ExternalLink, MapPin } from 'lucide-react';
import { attractionApi } from '../lib/api';
import { attractionImage, pseudoRating } from '../lib/mock';
import { fetchCurrentWeatherForAttraction } from '../lib/weather';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageTransition from '../components/PageTransition';
import CitySurvivalGuide from '../components/CitySurvivalGuide';
import TripBudgetCalculator from '../components/TripBudgetCalculator';

export default function PlaceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const toast = useToast();

  const [attraction, setAttraction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [weather, setWeather] = useState(undefined);

  // Lightbox state
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Favorites state
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const listResponse = await attractionApi.list();
        const place = (listResponse.data || []).find((item) => item._id === id);
        if (cancelled) return;

        if (!place) {
          setAttraction(null);
          setError('Landmark not found.');
          return;
        }

        setAttraction(place);

        const reviewResponse = await attractionApi.reviews(place._id).catch(() => ({ data: [] }));
        if (!cancelled) setReviews(reviewResponse.data || []);

        if (isLoggedIn) {
          try {
            const favRes = await attractionApi.favorites();
            if (!cancelled && favRes.data?.some((f) => f._id === place._id)) {
              setIsSaved(true);
            }
          } catch {
            // Ignore unauthorized check
          }
        }
      } catch {
        if (!cancelled) setError('Could not load landmark details. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();
    return () => { cancelled = true; };
  }, [id, isLoggedIn]);

  useEffect(() => {
    if (!attraction) return;
    let cancelled = false;

    const loadWeather = async () => {
      const weatherData = await fetchCurrentWeatherForAttraction(attraction);
      if (!cancelled) setWeather(weatherData);
    };

    loadWeather();
    return () => { cancelled = true; };
  }, [attraction]);

  const mapQuery = useMemo(() => {
    if (!attraction) return '';
    return encodeURIComponent(`${attraction.name}, ${attraction.cityName}`);
  }, [attraction]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    if (!isLoggedIn) {
      toast.info('Please sign in to post a review.');
      navigate('/login');
      return;
    }

    setSubmittingReview(true);
    try {
      const formData = new FormData();
      formData.append('attractionId', attraction._id);
      formData.append('rating', reviewRating);
      formData.append('comment', reviewComment.trim());

      await attractionApi.addReview(formData);
      const reviewResponse = await attractionApi.reviews(attraction._id);
      setReviews(reviewResponse.data || []);
      setReviewComment('');
      setReviewRating(5);
      toast.success('Review posted! Thanks for sharing your experience.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    if (!isLoggedIn) {
      toast.info('Please sign in to save places to your wishlist.');
      navigate('/login');
      return;
    }

    setSaving(true);
    try {
      if (isSaved) {
        await attractionApi.removeFavorite(attraction._id);
        setIsSaved(false);
        toast.info(`Removed ${attraction.name} from wishlist.`);
      } else {
        await attractionApi.addFavorite(attraction._id);
        setIsSaved(true);
        toast.success(`Saved ${attraction.name} to wishlist!`);
      }
    } catch {
      toast.error('Could not update wishlist.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-4xl py-12 text-center">
          <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay font-display">
            <Loader2 className="h-10 w-10 animate-spin text-cartoon-pink mx-auto mb-3" />
            <p className="font-bold text-slate-500">Loading landmark details...</p>
          </div>
        </section>
      </PageTransition>
    );
  }

  if (!attraction) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-2xl py-12 text-center">
          <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay font-display space-y-4">
            <h2 className="text-2xl font-black text-[#1E1B4B] dark:text-white">
              {error || 'Landmark not found'}
            </h2>
            <p className="text-xs font-bold text-slate-500">
              This landmark may have moved or the link is incorrect.
            </p>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="cartoon-btn px-6 py-2.5 rounded-full bg-cartoon-pink text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink"
            >
              Back to Explore 🧭
            </button>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {/* Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => setIsLightboxOpen(false)}
          >
            <button
              type="button"
              aria-label="Close enlarged photo"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute right-6 top-6 text-white hover:text-cartoon-pink p-2 rounded-full bg-white/10"
            >
              <X className="h-7 w-7" />
            </button>
            <img
              src={attraction.imageUrl || attractionImage(attraction.name)}
              alt={attraction.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[90vw] rounded-3xl border-4 border-white shadow-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-left my-2">
        {/* Main Place Card */}
        <article className="overflow-hidden rounded-[2.8rem] bg-white dark:bg-slate-950 border-4 border-[#1E1B4B] shadow-clay">
          <div className="relative h-72 sm:h-96 overflow-hidden border-b-4 border-[#1E1B4B] cursor-pointer group" onClick={() => setIsLightboxOpen(true)}>
            <img
              src={attraction.imageUrl || attractionImage(attraction.name)}
              alt={attraction.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = attractionImage(attraction.name);
              }}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/85 via-transparent to-transparent" />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(-1);
              }}
              className="absolute left-4 top-4 bg-white dark:bg-slate-900 text-[#1E1B4B] dark:text-white px-4 py-1.5 rounded-full font-display font-black text-xs border-2 border-[#1E1B4B] shadow-sm cartoon-btn"
            >
              ← Back
            </button>

            <div className="absolute top-4 right-4" onClick={(e) => e.stopPropagation()}>
              <CitySurvivalGuide cityName={attraction.cityName} />
            </div>

            <div className="absolute bottom-6 left-6 right-6 text-white flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="bg-cartoon-pink text-white px-3 py-1 rounded-full text-xs font-black uppercase border-2 border-[#1E1B4B]">
                  {attraction.category || 'Landmark'}
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-black mt-2 drop-shadow">
                  {attraction.name}
                </h1>
                <p className="text-xs font-bold text-sky-200 flex items-center gap-1 mt-1">
                  <MapPin className="h-4 w-4 text-cartoon-yellow" /> {attraction.cityName}
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSave();
                }}
                className={`cartoon-btn px-4 py-2 rounded-full font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink flex items-center gap-1.5 ${
                  isSaved ? 'bg-cartoon-pink text-white' : 'bg-white text-[#1E1B4B]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>

          <div className="grid gap-8 p-6 lg:grid-cols-[1.4fr_1fr] lg:p-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="flex items-center gap-1 font-display font-black text-sm text-[#1E1B4B] dark:text-white bg-amber-100 dark:bg-amber-950/40 px-3 py-1 rounded-full border-2 border-[#1E1B4B] tabular-nums">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {attraction.rating ? Number(attraction.rating).toFixed(1) : pseudoRating(attraction._id)} / 5.0 Rating
                </span>
              </div>

              <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed max-w-[70ch]">
                {attraction.description}
              </p>

              {/* Info Badges */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="p-4 rounded-2xl bg-cartoon-blueSoft border-2 border-[#1E1B4B]">
                  <p className="font-display font-black text-xs text-sky-900 mb-1 flex items-center gap-1.5">
                    <Clock3 className="h-4 w-4 text-sky-700" /> Opening Hours
                  </p>
                  <p className="text-xs font-bold text-slate-700">09:00 AM – 08:00 PM Daily</p>
                </div>

                <div className="p-4 rounded-2xl bg-cartoon-yellowSoft border-2 border-[#1E1B4B]">
                  <p className="font-display font-black text-xs text-amber-900 mb-1 flex items-center gap-1.5">
                    <Ticket className="h-4 w-4 text-amber-700" /> Estimated Entry
                  </p>
                  <p className="text-xs font-bold text-slate-700 tabular-nums">₹50 – ₹1,500 per visitor</p>
                </div>

                <div className="p-4 rounded-2xl bg-cartoon-mintSoft border-2 border-[#1E1B4B] sm:col-span-2">
                  <p className="font-display font-black text-xs text-emerald-900 mb-1 flex items-center gap-1.5">
                    <CloudSun className="h-4 w-4 text-emerald-700" /> Live Weather
                  </p>
                  {weather ? (
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-800 tabular-nums">
                      <span className="bg-white px-2.5 py-1 rounded-full border border-[#1E1B4B]">
                        {Math.round(weather.temperature)}°C
                      </span>
                      <span>{weather.conditionLabel}</span>
                      <span className="flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> {Math.round(weather.windSpeed)} km/h</span>
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-slate-700">Fetching live weather forecast... 🌤️</p>
                  )}
                </div>
              </div>

              {/* Reviews Section */}
              <div className="mt-8 border-t-2 border-slate-100 dark:border-slate-800 pt-6">
                <h3 className="font-display font-black text-xl text-[#1E1B4B] dark:text-white mb-4">
                  Traveler Reviews ({reviews.length}) 💬
                </h3>

                {/* Review Form */}
                <form onSubmit={handleReviewSubmit} className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B]">
                  <div className="flex items-center gap-1 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setReviewRating(star)}
                        className="cartoon-btn p-0.5"
                      >
                        <Star className={`h-6 w-6 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full p-3 rounded-xl border-2 border-[#1E1B4B] text-xs font-bold bg-white dark:bg-slate-950 focus:outline-none dark:text-white mb-3"
                    required
                  />

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 rounded-full bg-cartoon-pink text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink cartoon-btn disabled:opacity-60"
                  >
                    {submittingReview ? 'Posting...' : 'Post Review 🚀'}
                  </button>
                </form>

                {/* Review List */}
                <div className="space-y-3">
                  {reviews.length === 0 ? (
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      No reviews yet — be the first traveler to review {attraction.name}!
                    </p>
                  ) : (
                    reviews.map((r, idx) => (
                      <div key={r._id || idx} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B] text-left">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-display font-black text-xs text-[#1E1B4B] dark:text-white">
                            {r.user?.name || 'Explorer'}
                          </span>
                          <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {r.rating}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                          {r.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Google Map & Trip Estimator */}
            <aside className="space-y-6">
              <div className="rounded-3xl border-3 border-[#1E1B4B] bg-white dark:bg-slate-950 overflow-hidden shadow-soft text-left">
                <div className="p-3.5 bg-[#1E1B4B] text-white flex items-center justify-between border-b-2 border-[#312E81]">
                  <span className="font-display font-black text-xs flex items-center gap-1.5">
                    <MapPinned className="h-4 w-4 text-cartoon-pink" /> Interactive Map 🗺️
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-black text-cartoon-yellow hover:underline flex items-center gap-1"
                  >
                    Open Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="relative h-72 w-full bg-slate-100">
                  <iframe
                    title={`Map of ${attraction.name}`}
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                    className="h-full w-full border-0"
                  />
                </div>
              </div>

              {/* Trip Budget Quick Estimator */}
              <TripBudgetCalculator defaultCity={attraction.cityName} />
            </aside>
          </div>
        </article>
      </div>
    </PageTransition>
  );
}
