import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CloudSun,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  Plus,
  Star,
  Wind,
  X,
  Maximize2
} from 'lucide-react';
import { attractionApi } from '../lib/api';
import { attractionImage } from '../lib/mock';
import { getAttractionCoords } from '../lib/coordinates';
import { fetchCurrentWeatherForAttraction } from '../lib/weather';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageTransition from '../components/PageTransition';
import InteractiveMap from '../components/InteractiveMap';
import AttractionCard from '../components/AttractionCard';
import AddToTripModal from '../components/AddToTripModal';
import CitySurvivalGuide from '../components/CitySurvivalGuide';
import TripBudgetCalculator from '../components/TripBudgetCalculator';

export default function PlaceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const toast = useToast();

  const [attraction, setAttraction] = useState(null);
  const [allAttractions, setAllAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [weather, setWeather] = useState(null);

  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [tripModalPlace, setTripModalPlace] = useState(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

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
        const list = listResponse.data || [];
        const place = list.find((item) => item._id === id);
        if (cancelled) return;

        setAllAttractions(list);

        if (!place) {
          setAttraction(null);
          setError('Place not found.');
          return;
        }

        setAttraction(place);

        const reviewResponse = await attractionApi.reviews(place._id).catch(() => ({ data: [] }));
        if (!cancelled) setReviews(reviewResponse.data || []);

        if (isLoggedIn) {
          const favRes = await attractionApi.favorites().catch(() => ({ data: [] }));
          if (!cancelled) {
            setIsSaved(Boolean(favRes.data?.some((f) => f._id === place._id)));
          }
        }
      } catch {
        if (!cancelled) setError('Could not load destination details.');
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
    setWeather(null);
    fetchCurrentWeatherForAttraction(attraction).then((data) => {
      if (!cancelled) setWeather(data);
    });
    return () => { cancelled = true; };
  }, [attraction]);

  const coords = useMemo(() => getAttractionCoords(attraction), [attraction]);

  const nearbyPlaces = useMemo(() => {
    if (!attraction) return [];
    const sameCity = allAttractions.filter(
      (a) => a._id !== attraction._id && a.cityName?.toLowerCase() === attraction.cityName?.toLowerCase()
    );
    if (sameCity.length >= 2) return sameCity.slice(0, 3);
    const sameCat = allAttractions.filter(
      (a) => a._id !== attraction._id && a.category === attraction.category && !sameCity.some((s) => s._id === a._id)
    );
    return [...sameCity, ...sameCat].slice(0, 3);
  }, [allAttractions, attraction]);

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
      toast.success('Review posted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSave = async () => {
    if (saving || !attraction) return;
    if (!isLoggedIn) {
      toast.info('Please sign in to save places.');
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      if (isSaved) {
        await attractionApi.removeFavorite(attraction._id);
        setIsSaved(false);
        toast.info(`Removed ${attraction.name} from saved places.`);
      } else {
        await attractionApi.addFavorite(attraction._id);
        setIsSaved(true);
        toast.success(`Saved ${attraction.name}.`);
      }
    } catch {
      toast.error('Could not update saved places.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="mx-auto flex min-h-[55vh] max-w-[1200px] items-center justify-center px-4 py-20">
          <div className="flex flex-col items-center gap-3 text-ink-muted dark:text-night-muted">
            <Loader2 className="h-7 w-7 animate-spin text-forest dark:text-mustard" />
            <p className="text-sm">Loading destination…</p>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!attraction) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <h1 className="font-display text-3xl text-ink dark:text-night-text">
            {error || 'Destination not found'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
            This place may have moved or the link may be outdated.
          </p>
          <Link to="/explore" className="btn-primary mt-6">
            Back to Explore
          </Link>
        </div>
      </PageTransition>
    );
  }

  const imageUrl = attraction.imageUrl || attractionImage(attraction.name);
  const hasRealRating = typeof attraction.rating === 'number' && Number.isFinite(attraction.rating);

  return (
    <PageTransition>
      <AddToTripModal place={tripModalPlace} onClose={() => setTripModalPlace(null)} />

      {/* Image Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              aria-label="Close enlarged photo"
              onClick={() => setIsLightboxOpen(false)}
              className="absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={imageUrl}
              alt={attraction.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[92vw] rounded-[20px] object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1280px] px-4 py-8 text-left sm:px-6 lg:px-8">
        {/* Top Breadcrumb Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-[10px] border border-sand bg-white px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-sand-soft dark:border-night-border dark:bg-night-surface dark:text-night-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <CitySurvivalGuide cityName={attraction.cityName} />
            <button
              type="button"
              onClick={() => setTripModalPlace(attraction)}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to trip
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-medium transition ${
                isSaved
                  ? 'bg-clay text-white hover:bg-clay-deep'
                  : 'bg-forest text-white hover:bg-forest-hover'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save place'}
            </button>
          </div>
        </div>

        {/* Hero Photo */}
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          className="group relative block aspect-[16/9] max-h-[500px] w-full overflow-hidden rounded-[24px] border border-sand bg-sand-soft text-left shadow-card sm:aspect-[21/9] dark:border-night-border"
        >
          <img
            src={imageUrl}
            alt={attraction.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = attractionImage(attraction.name);
            }}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-ink shadow-soft backdrop-blur-sm">
            <Maximize2 className="h-3.5 w-3.5" />
            View photo
          </span>
        </button>

        {/* Main Content Grid */}
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.45fr_1fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
              {attraction.category && (
                <span className="rounded-full bg-sage-light px-3 py-1 text-forest dark:bg-night-elevated dark:text-sage">
                  {attraction.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-ink-muted dark:text-night-muted">
                <MapPin className="h-3.5 w-3.5 text-clay" />
                {attraction.cityName}
              </span>
              {hasRealRating && (
                <span className="inline-flex items-center gap-1 text-ink tabular-nums dark:text-night-text">
                  <Star className="h-3.5 w-3.5 fill-mustard text-mustard" />
                  {attraction.rating.toFixed(1)}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-3xl font-normal leading-tight text-ink sm:text-5xl dark:text-night-text">
              {attraction.name}
            </h1>

            <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-ink-muted dark:text-night-muted">
              {attraction.description}
            </p>

            {/* Live Weather Card (only real data from Open-Meteo) */}
            <div className="mt-8 rounded-[20px] border border-sand bg-white p-5 dark:border-night-border dark:bg-night-surface">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-mustard-light text-mustard-deep dark:bg-night-elevated dark:text-mustard">
                    <CloudSun className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink-muted dark:text-night-muted">
                      Current weather in {attraction.cityName}
                    </p>
                    {weather ? (
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm font-medium text-ink tabular-nums dark:text-night-text">
                        <span>{Math.round(weather.temperature)}°C</span>
                        <span className="text-ink-muted dark:text-night-muted">· {weather.conditionLabel}</span>
                        <span className="inline-flex items-center gap-1 text-ink-muted dark:text-night-muted">
                          · <Wind className="h-3.5 w-3.5" /> {Math.round(weather.windSpeed)} km/h
                        </span>
                      </p>
                    ) : (
                      <p className="mt-0.5 text-sm text-ink-subtle dark:text-night-muted">
                        Weather conditions currently unavailable
                      </p>
                    )}
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Directions
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Reviews */}
            <section className="mt-12 border-t border-sand pt-10 dark:border-night-border">
              <h2 className="font-display text-2xl font-normal text-ink dark:text-night-text">
                Traveler reviews ({reviews.length})
              </h2>

              <form
                onSubmit={handleReviewSubmit}
                className="mt-5 rounded-[20px] border border-sand bg-white p-5 dark:border-night-border dark:bg-night-surface"
              >
                <div className="mb-3 flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setReviewRating(star)}
                      className="rounded-md p-1 transition hover:bg-sand-soft dark:hover:bg-night-elevated"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= reviewRating ? 'fill-mustard text-mustard' : 'text-sand-strong dark:text-night-border'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share tips or impressions from your visit..."
                  className="editorial-input"
                  required
                />

                <div className="mt-3 flex justify-end">
                  <button type="submit" disabled={submittingReview} className="btn-primary px-5 py-2 text-xs">
                    {submittingReview ? 'Posting…' : 'Post review'}
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-3">
                {reviews.length === 0 ? (
                  <p className="rounded-[16px] border border-dashed border-sand bg-white/50 px-5 py-6 text-sm text-ink-muted dark:border-night-border dark:bg-night-surface/50 dark:text-night-muted">
                    No reviews yet for {attraction.name}. Share the first note above.
                  </p>
                ) : (
                  reviews.map((r, idx) => (
                    <div
                      key={r._id || idx}
                      className="rounded-[18px] border border-sand bg-white p-5 dark:border-night-border dark:bg-night-surface"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink dark:text-night-text">
                          {r.user?.name || 'Traveler'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink tabular-nums dark:text-night-text">
                          <Star className="h-3.5 w-3.5 fill-mustard text-mustard" />
                          {r.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
                        {r.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Right Sidebar: Interactive Map & Quick Estimator */}
          <aside className="space-y-6">
            <div className="overflow-hidden rounded-[22px] border border-sand bg-white shadow-soft dark:border-night-border dark:bg-night-surface">
              <div className="flex items-center justify-between border-b border-sand px-5 py-3.5 dark:border-night-border">
                <span className="text-xs font-semibold text-ink dark:text-night-text">
                  Location on map
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline dark:text-mustard"
                >
                  Open Google Maps
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="h-72 w-full">
                {coords ? (
                  <InteractiveMap
                    items={[{ id: attraction._id, name: attraction.name, lat: coords.lat, lng: coords.lng }]}
                    selectedId={attraction._id}
                    singleZoom={13}
                    className="h-full w-full"
                  />
                ) : (
                  <iframe
                    title={`Map of ${attraction.name}`}
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                    className="h-full w-full border-0"
                  />
                )}
              </div>
            </div>

            <TripBudgetCalculator defaultCity={attraction.cityName} compact />
          </aside>
        </div>

        {/* Nearby / Related Places */}
        {nearbyPlaces.length > 0 && (
          <section className="mt-16 border-t border-sand pt-12 dark:border-night-border">
            <h2 className="font-display text-2xl font-normal text-ink sm:text-3xl dark:text-night-text">
              Nearby &amp; related places
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {nearbyPlaces.map((place) => (
                <AttractionCard
                  key={place._id}
                  attraction={place}
                  onAddToTrip={setTripModalPlace}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
}
