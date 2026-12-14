import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, MapPinned, Navigation, X, Sparkles, Star, MapPin, Calculator, Compass, Layers, Backpack, MessageSquare, Dices, Landmark } from 'lucide-react';
import { attractionApi, cityApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AttractionCard from '../components/AttractionCard';
import CityCard from '../components/CityCard';
import SkeletonCard from '../components/SkeletonCard';
import PageTransition from '../components/PageTransition';
import TripBudgetCalculator from '../components/TripBudgetCalculator';
import ItineraryGenerator from '../components/ItineraryGenerator';
import CitySurvivalGuide from '../components/CitySurvivalGuide';
import PackingListGenerator from '../components/PackingListGenerator';
import LocalLingoTranslator from '../components/LocalLingoTranslator';
import SurpriseDestinationSpinner from '../components/SurpriseDestinationSpinner';
import { countries, categories, cityImage, pseudoRating } from '../lib/mock';
import { getDistanceKm } from '../lib/location';
import { fetchCoordinatesForAttraction } from '../lib/weather';

const VALID_TABS = new Set(['cities', 'landmarks', 'itinerary', 'budget', 'packing', 'lingo', 'spinner']);

export default function ExploreCitiesPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(VALID_TABS.has(initialTab) ? initialTab : 'cities');

  const [cities, setCities] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAttractions, setLoadingAttractions] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState('All');
  const [tier, setTier] = useState('All');
  const [landmarkCategory, setLandmarkCategory] = useState('All');

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [nearbyAttractions, setNearbyAttractions] = useState([]);
  const [lightboxCity, setLightboxCity] = useState(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
    const t = searchParams.get('tab');
    if (t && VALID_TABS.has(t)) setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (!lightboxCity) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxCity(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxCity]);

  useEffect(() => {
    cityApi
      .list()
      .then((response) => setCities(response.data || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    attractionApi
      .list()
      .then((response) => setAttractions(response.data || []))
      .catch(() => setAttractions([]))
      .finally(() => setLoadingAttractions(false));
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavorites([]);
      return;
    }
    attractionApi
      .favorites()
      .then((response) => setFavorites((response.data || []).map((f) => f._id)))
      .catch(() => {});
  }, [isLoggedIn]);

  const handleToggleFavorite = async (attractionId, isCurrentlySaved) => {
    if (!isLoggedIn) {
      toast.info('Sign in to save places to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      if (isCurrentlySaved) {
        await attractionApi.removeFavorite(attractionId);
        setFavorites((prev) => prev.filter((id) => id !== attractionId));
        toast.info('Removed from wishlist.');
      } else {
        await attractionApi.addFavorite(attractionId);
        setFavorites((prev) => [...new Set([...prev, attractionId])]);
        toast.success('Saved to wishlist!');
      }
    } catch {
      toast.error('Could not update wishlist.');
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support geolocation.');
      return;
    }

    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocating(false);
        toast.success('Location detected! Showing nearest spots.');
      },
      () => {
        setLocationError('Unable to fetch location. Please allow location access.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    if (!userLocation || !attractions.length) {
      setNearbyAttractions([]);
      return;
    }

    let cancelled = false;
    const buildNearby = async () => {
      const mapped = await Promise.all(
        attractions.map(async (attr) => {
          const point = await fetchCoordinatesForAttraction(attr);
          if (!point) return null;
          return {
            ...attr,
            distanceKm: getDistanceKm(
              userLocation.latitude,
              userLocation.longitude,
              point.latitude,
              point.longitude
            )
          };
        })
      );

      const sorted = mapped.filter(Boolean).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 6);
      if (!cancelled) setNearbyAttractions(sorted);
    };

    buildNearby();
    return () => { cancelled = true; };
  }, [attractions, userLocation]);

  const filtered = useMemo(() => {
    return cities.filter((city) => {
      const bySearch = `${city.cityName} ${city.description}`.toLowerCase().includes(search.toLowerCase());
      const byCountry = country === 'All' || city.country === country;
      const byTier = tier === 'All' || city.tier === tier;
      return bySearch && byCountry && byTier;
    });
  }, [cities, search, country, tier]);

  const filteredAttractions = useMemo(() => {
    return attractions.filter((attr) => {
      const bySearch = `${attr.name} ${attr.cityName} ${attr.description}`
        .toLowerCase()
        .includes(search.toLowerCase());
      const byCat = landmarkCategory === 'All' || attr.category?.toLowerCase() === landmarkCategory.toLowerCase();
      return bySearch && byCat;
    });
  }, [attractions, search, landmarkCategory]);

  const cityAttractions = useMemo(() => {
    if (!lightboxCity) return [];
    return attractions.filter(
      (a) => a.cityName?.toLowerCase() === lightboxCity.cityName?.toLowerCase()
    );
  }, [attractions, lightboxCity]);

  const activeCityName = useMemo(() => {
    if (!search.trim()) return 'Mumbai';
    const match = cities.find((c) => c.cityName.toLowerCase().includes(search.trim().toLowerCase()));
    return match ? match.cityName : search.trim();
  }, [cities, search]);

  return (
    <>
      {/* Cartoon City Details Lightbox Modal */}
      <AnimatePresence>
        {lightboxCity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setLightboxCity(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${lightboxCity.cityName} details`}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-950 rounded-[2.5rem] border-4 border-[#1E1B4B] shadow-clay overflow-y-auto text-left"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Cover Image */}
              <div className="relative h-64 overflow-hidden border-b-4 border-[#1E1B4B]">
                <img
                  src={lightboxCity.imageUrl || cityImage(lightboxCity.cityName)}
                  alt={lightboxCity.cityName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/85 via-transparent to-transparent" />

                <button
                  type="button"
                  aria-label="Close city details"
                  onClick={() => setLightboxCity(null)}
                  className="absolute right-4 top-4 bg-white/90 dark:bg-slate-900 text-[#1E1B4B] dark:text-white p-2 rounded-full border-2 border-[#1E1B4B] hover:bg-cartoon-pink hover:text-white transition cartoon-btn"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="absolute bottom-4 left-6 text-white">
                  <span className="bg-cartoon-yellow text-[#1E1B4B] px-3 py-1 rounded-full text-xs font-black uppercase border-2 border-[#1E1B4B] shadow-sm">
                    {lightboxCity.tier || 'Tier 1'} ⭐
                  </span>
                  <h3 className="font-display text-3xl font-black mt-2 flex items-center gap-2">
                    {lightboxCity.cityName}
                  </h3>
                  <p className="text-xs font-bold text-sky-200 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-cartoon-pink" /> {lightboxCity.country || 'India'}
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="font-display font-black text-lg text-[#1E1B4B] dark:text-white mb-2">
                    Destination Overview 🌴
                  </h4>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lightboxCity.description}
                  </p>
                </div>

                {/* Famous Landmarks in City */}
                <div>
                  <h4 className="font-display font-black text-lg text-[#1E1B4B] dark:text-white mb-3 flex items-center justify-between">
                    <span>Famous Landmarks 🏰</span>
                    <span className="text-xs font-bold text-cartoon-pink tabular-nums">
                      {cityAttractions.length} Places Found
                    </span>
                  </h4>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {cityAttractions.length > 0 ? (
                      cityAttractions.map((attr) => (
                        <button
                          key={attr._id}
                          type="button"
                          onClick={() => {
                            setLightboxCity(null);
                            navigate(`/places/${attr._id}`);
                          }}
                          className="w-full text-left p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border-2 border-[#1E1B4B] flex items-center gap-3 cursor-pointer hover:bg-cartoon-blueSoft dark:hover:bg-slate-800 transition cartoon-card"
                        >
                          <img
                            src={attr.imageUrl}
                            alt={attr.name}
                            className="w-12 h-12 rounded-xl object-cover border-2 border-[#1E1B4B] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h5 className="font-display font-black text-xs text-[#1E1B4B] dark:text-white truncate">
                              {attr.name}
                            </h5>
                            <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 tabular-nums">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {attr.rating || pseudoRating(attr._id)}
                            </span>
                          </div>
                        </button>
                      ))
                    ) : (
                      <p className="text-xs font-bold text-slate-400 col-span-2">
                        No attractions listed for this city yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSearch(lightboxCity.cityName);
                      setLightboxCity(null);
                      setActiveTab('itinerary');
                    }}
                    className="flex-1 py-3 px-4 rounded-full bg-cartoon-blue text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayBlue cartoon-btn"
                  >
                    Build {lightboxCity.cityName} Itinerary 🧭
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxCity(null);
                      navigate(`/hotels?search=${encodeURIComponent(lightboxCity.cityName)}`);
                    }}
                    className="flex-1 py-3 px-4 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayYellow cartoon-btn"
                  >
                    Find Hotel Stays 🏨
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PageTransition>
        <div className="text-left my-2">
          {/* Header Title & SOS Guide */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-cartoon-pink">
                City Explorer Suite 🗺️
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1E1B4B] dark:text-white mt-1 flex items-center gap-2">
                Explore Cities & Travel Tools <Sparkles className="h-6 w-6 text-cartoon-yellow" />
              </h1>
            </div>

            <CitySurvivalGuide cityName={activeCityName} />
          </div>

          {/* Useful Tool Tabs Switcher */}
          <div className="flex items-center gap-2.5 mb-6 overflow-x-auto scrollbar-none pb-2">
            {[
              { id: 'cities', label: 'Cities Directory 🏙️', icon: Layers, activeClass: 'bg-cartoon-pink text-white shadow-clayPink' },
              { id: 'landmarks', label: 'All Landmarks 🏰', icon: Landmark, activeClass: 'bg-cartoon-purple text-white shadow-clayPurple' },
              { id: 'itinerary', label: 'AI Itinerary 🧭', icon: Compass, activeClass: 'bg-cartoon-blue text-white shadow-clayBlue' },
              { id: 'budget', label: 'Budget Calculator 💰', icon: Calculator, activeClass: 'bg-cartoon-yellow text-[#1E1B4B] shadow-clayYellow' },
              { id: 'packing', label: 'Packing Checklist 🎒', icon: Backpack, activeClass: 'bg-cartoon-purple text-white shadow-clayPurple' },
              { id: 'lingo', label: 'Street Lingo 🗣️', icon: MessageSquare, activeClass: 'bg-amber-400 text-[#1E1B4B] shadow-clayYellow' },
              { id: 'spinner', label: 'Surprise Me! 🎲', icon: Dices, activeClass: 'bg-cartoon-mint text-[#1E1B4B] shadow-clayMint' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cartoon-btn px-4 py-2 rounded-full font-display font-black text-xs border-2 border-[#1E1B4B] flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? tab.activeClass
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Cities Directory */}
          {activeTab === 'cities' && (
            <>
              {/* Location Card */}
              <div className="p-5 rounded-[2.2rem] bg-white dark:bg-slate-950 border-3 border-[#1E1B4B] shadow-soft mb-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display font-black text-sm text-[#1E1B4B] dark:text-white flex items-center gap-2">
                    <MapPinned className="h-5 w-5 text-cartoon-pink" /> Nearby Tourist Spots 📍
                  </p>

                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={locating}
                    className="cartoon-btn inline-flex items-center gap-2 rounded-full bg-cartoon-blue px-4 py-2 text-xs font-display font-black text-white border-2 border-[#1E1B4B] shadow-clayBlue disabled:opacity-60"
                  >
                    {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
                    {locating ? 'Locating...' : userLocation ? 'Location Enabled 🛰️' : 'Use My Location 📍'}
                  </button>
                </div>

                {locationError && <p className="mt-2 text-xs font-bold text-rose-500">{locationError}</p>}

                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {loadingAttractions ? (
                    Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
                  ) : !userLocation ? (
                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B] font-bold text-xs text-slate-500 dark:text-slate-400 md:col-span-3">
                      Enable location access to see the nearest tourist spots around you! 🗺️
                    </div>
                  ) : nearbyAttractions.length ? (
                    nearbyAttractions.map((attr) => (
                      <AttractionCard
                        key={attr._id}
                        attraction={attr}
                        distanceKm={attr.distanceKm}
                        saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                        onSave={isLoggedIn ? handleToggleFavorite : undefined}
                      />
                    ))
                  ) : (
                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-[#1E1B4B] font-bold text-xs text-slate-500 dark:text-slate-400 md:col-span-3">
                      No nearby places found right now.
                    </div>
                  )}
                </div>
              </div>

              {/* Search Filter Controls Bar */}
              <div className="p-4 rounded-[2.2rem] bg-[#E0F2FE] dark:bg-slate-950 border-3 border-[#1E1B4B] shadow-soft mb-8">
                <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
                  <input
                    type="text"
                    placeholder="Search city name or description..."
                    aria-label="Search cities"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#1E1B4B] font-bold text-xs focus:outline-none dark:text-white"
                  />

                  <div className="flex gap-2">
                    <select
                      aria-label="Filter by country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#1E1B4B] font-display font-black text-xs text-[#1E1B4B] dark:text-white"
                    >
                      {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select
                      aria-label="Filter by city tier"
                      value={tier}
                      onChange={(e) => setTier(e.target.value)}
                      className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#1E1B4B] font-display font-black text-xs text-[#1E1B4B] dark:text-white"
                    >
                      {['All', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Cities Directory Grid */}
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} tall />)
                ) : filtered.length > 0 ? (
                  filtered.map((city) => (
                    <CityCard
                      key={city._id}
                      city={city}
                      onImageClick={() => setLightboxCity(city)}
                      onClick={() => setLightboxCity(city)}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center bg-white dark:bg-slate-950 rounded-[2.2rem] border-3 border-[#1E1B4B]">
                    <p className="font-display font-black text-base text-[#1E1B4B] dark:text-white">
                      No cities match "{search}". Try clearing your filters!
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: All Landmarks Browser */}
          {activeTab === 'landmarks' && (
            <div className="space-y-6">
              <div className="p-4 rounded-[2.2rem] bg-cartoon-purpleSoft dark:bg-slate-950 border-3 border-[#1E1B4B] shadow-soft space-y-3">
                <input
                  type="text"
                  placeholder="Search landmarks by name or city..."
                  aria-label="Search landmarks"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#1E1B4B] font-bold text-xs focus:outline-none dark:text-white"
                />
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setLandmarkCategory(cat)}
                      className={`cartoon-btn px-3.5 py-1.5 rounded-full font-display text-xs font-black border-2 border-[#1E1B4B] ${
                        landmarkCategory === cat
                          ? 'bg-cartoon-pink text-white shadow-clayPink'
                          : 'bg-white dark:bg-slate-900 text-[#1E1B4B] dark:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {loadingAttractions ? (
                  Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                ) : filteredAttractions.length > 0 ? (
                  filteredAttractions.map((attr) => (
                    <AttractionCard
                      key={attr._id}
                      attraction={attr}
                      saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                      onSave={isLoggedIn ? handleToggleFavorite : undefined}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center bg-white dark:bg-slate-950 rounded-[2.2rem] border-3 border-[#1E1B4B]">
                    <p className="font-display font-black text-base text-[#1E1B4B] dark:text-white">
                      No landmarks found for these filters.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: AI Day-by-Day Itinerary Builder */}
          {activeTab === 'itinerary' && (
            <ItineraryGenerator selectedCity={activeCityName} />
          )}

          {/* TAB 4: Trip Budget Calculator */}
          {activeTab === 'budget' && (
            <TripBudgetCalculator defaultCity={activeCityName} />
          )}

          {/* TAB 5: Packing Checklist */}
          {activeTab === 'packing' && (
            <PackingListGenerator />
          )}

          {/* TAB 6: Street Lingo */}
          {activeTab === 'lingo' && (
            <LocalLingoTranslator currentCity={activeCityName} />
          )}

          {/* TAB 7: Surprise Spinner */}
          {activeTab === 'spinner' && (
            <SurpriseDestinationSpinner />
          )}
        </div>
      </PageTransition>
    </>
  );
}
