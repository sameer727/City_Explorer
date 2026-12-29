import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Map as MapIcon,
  List,
  Navigation,
  Loader2,
  X,
  Star,
  MapPin,
  Heart,
  Plus,
  ArrowUpRight,
  Compass,
  Calculator,
  Backpack,
  MessageSquare,
  Dices
} from 'lucide-react';
import { attractionApi, cityApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { categories, countries } from '../lib/mock';
import { getAttractionCoords, getCityCoords } from '../lib/coordinates';
import { getDistanceKm } from '../lib/location';
import InteractiveMap from '../components/InteractiveMap';
import SearchBar from '../components/SearchBar';
import FilterChips from '../components/FilterChips';
import AttractionCard from '../components/AttractionCard';
import CityCard from '../components/CityCard';
import SkeletonCard from '../components/SkeletonCard';
import AddToTripModal from '../components/AddToTripModal';
import CitySurvivalGuide from '../components/CitySurvivalGuide';
import ItineraryGenerator from '../components/ItineraryGenerator';
import TripBudgetCalculator from '../components/TripBudgetCalculator';
import PackingListGenerator from '../components/PackingListGenerator';
import LocalLingoTranslator from '../components/LocalLingoTranslator';
import SurpriseDestinationSpinner from '../components/SurpriseDestinationSpinner';

const VALID_MODES = new Set(['places', 'cities', 'tools']);
const VALID_TOOLS = new Set(['itinerary', 'budget', 'packing', 'lingo', 'spinner']);

export default function ExploreCitiesPage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab');
  const initialMode = initialTab === 'cities' || initialTab === 'tools' ? initialTab : 'places';
  const initialTool = VALID_TOOLS.has(searchParams.get('tool')) ? searchParams.get('tool') : 'itinerary';
  const initialCategory = searchParams.get('category') || 'All';
  const initialView = searchParams.get('view') === 'map' ? 'map' : 'list';

  const [mode, setMode] = useState(VALID_MODES.has(initialMode) ? initialMode : 'places');
  const [activeTool, setActiveTool] = useState(initialTool);
  const [mobileView, setMobileView] = useState(initialView);

  const [cities, setCities] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(categories.includes(initialCategory) ? initialCategory : 'All');
  const [country, setCountry] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [selectedId, setSelectedId] = useState(null);
  const [tripModalPlace, setTripModalPlace] = useState(null);
  const cardRefs = useRef(new Map());

  // Sync URL query changes
  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
    const tab = searchParams.get('tab');
    if (tab && VALID_MODES.has(tab)) setMode(tab);
    const cat = searchParams.get('category');
    if (cat && categories.includes(cat)) setCategory(cat);
    const tool = searchParams.get('tool');
    if (tool && VALID_TOOLS.has(tool)) setActiveTool(tool);
    if (searchParams.get('view') === 'map') setMobileView('map');
  }, [searchParams]);

  // Fetch data
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [citiesRes, attrsRes] = await Promise.all([
          cityApi.list().catch(() => ({ data: [] })),
          attractionApi.list().catch(() => ({ data: [] }))
        ]);
        if (!cancelled) {
          setCities(citiesRes.data || []);
          setAttractions(attrsRes.data || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavorites([]);
      return;
    }
    attractionApi
      .favorites()
      .then((res) => setFavorites((res.data || []).map((f) => f._id)))
      .catch(() => {});
  }, [isLoggedIn]);

  const handleUseMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support geolocation.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
        setSortBy('nearest');
        setLocating(false);
        toast.success('Location detected. Sorted by nearest.');
      },
      () => {
        setLocationError('Location access declined. You can continue searching manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [toast]);

  useEffect(() => {
    if (searchParams.get('autoLocate') === '1' && !userLocation && !locating) {
      handleUseMyLocation();
      const next = new URLSearchParams(searchParams);
      next.delete('autoLocate');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, userLocation, locating, handleUseMyLocation]);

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
        toast.info('Removed from saved places.');
      } else {
        await attractionApi.addFavorite(attractionId);
        setFavorites((prev) => [...new Set([...prev, attractionId])]);
        toast.success('Saved to your wishlist.');
      }
    } catch {
      toast.error('Could not update saved places.');
    }
  };

  // Enrich places with real coordinates & optional distance
  const filteredPlaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = attractions
      .map((attr) => {
        const coords = getAttractionCoords(attr);
        const distanceKm = userLocation && coords
          ? getDistanceKm(userLocation.latitude, userLocation.longitude, coords.lat, coords.lng)
          : undefined;
        return { ...attr, coords, distanceKm };
      })
      .filter((attr) => {
        const matchSearch =
          !q ||
          `${attr.name} ${attr.cityName} ${attr.description} ${attr.category || ''}`
            .toLowerCase()
            .includes(q);
        const matchCat = category === 'All' || (attr.category || '').toLowerCase() === category.toLowerCase();
        return matchSearch && matchCat;
      });

    if (sortBy === 'rating') {
      list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'nearest' && userLocation) {
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    return list;
  }, [attractions, search, category, sortBy, userLocation]);

  const filteredCities = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = cities
      .map((city) => {
        const coords = getCityCoords(city.cityName);
        const distanceKm = userLocation && coords
          ? getDistanceKm(userLocation.latitude, userLocation.longitude, coords.lat, coords.lng)
          : undefined;
        return { ...city, coords, distanceKm };
      })
      .filter((city) => {
        const matchSearch =
          !q || `${city.cityName} ${city.country || ''} ${city.description}`.toLowerCase().includes(q);
        const matchCountry = country === 'All' || city.country === country;
        return matchSearch && matchCountry;
      });

    if (sortBy === 'name') {
      list.sort((a, b) => a.cityName.localeCompare(b.cityName));
    } else if (sortBy === 'nearest' && userLocation) {
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    return list;
  }, [cities, search, country, sortBy, userLocation]);

  // Unified items passed to InteractiveMap
  const mapItems = useMemo(() => {
    if (mode === 'cities') {
      return filteredCities
        .filter((c) => c.coords)
        .map((c) => ({
          id: c._id,
          type: 'city',
          name: c.cityName,
          subtitle: c.country || 'India',
          description: c.description,
          imageUrl: c.imageUrl,
          tier: c.tier,
          lat: c.coords.lat,
          lng: c.coords.lng,
          raw: c
        }));
    }
    return filteredPlaces
      .filter((p) => p.coords)
      .map((p) => ({
        id: p._id,
        type: 'place',
        name: p.name,
        subtitle: p.cityName,
        category: p.category,
        rating: p.rating,
        description: p.description,
        imageUrl: p.imageUrl,
        lat: p.coords.lat,
        lng: p.coords.lng,
        raw: p
      }));
  }, [mode, filteredCities, filteredPlaces]);

  const selectedMapItem = useMemo(
    () => mapItems.find((item) => item.id === selectedId) || null,
    [mapItems, selectedId]
  );

  // Sync card scroll when marker clicked
  const handleMarkerSelect = useCallback((item) => {
    setSelectedId(item.id);
    const el = cardRefs.current.get(item.id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  const handleCardSelect = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const activeCityName = useMemo(() => {
    if (!search.trim()) return 'Mumbai';
    const match = cities.find((c) => c.cityName.toLowerCase().includes(search.trim().toLowerCase()));
    return match ? match.cityName : search.trim();
  }, [cities, search]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setSelectedId(null);
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextMode);
    setSearchParams(next, { replace: true });
  };

  // Tools View (full-width editorial container)
  if (mode === 'tools') {
    const toolTabs = [
      { id: 'itinerary', label: 'Itinerary builder', icon: Compass },
      { id: 'budget', label: 'Budget calculator', icon: Calculator },
      { id: 'packing', label: 'Packing checklist', icon: Backpack },
      { id: 'lingo', label: 'Street lingo', icon: MessageSquare },
      { id: 'spinner', label: 'Destination spinner', icon: Dices }
    ];

    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 text-left sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6 dark:border-night-border">
          <div>
            <h1 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
              Travel planning tools
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
              Plan itineraries, estimate costs, prepare checklists, and check local essentials.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CitySurvivalGuide cityName={activeCityName} />
            <button type="button" onClick={() => switchMode('places')} className="btn-secondary">
              Back to map
            </button>
          </div>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {toolTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTool === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTool(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-forest text-white dark:bg-mustard dark:text-ink'
                    : 'border border-sand bg-white text-ink-muted hover:text-ink dark:border-night-border dark:bg-night-surface dark:text-night-muted'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          {activeTool === 'itinerary' && <ItineraryGenerator selectedCity={activeCityName} />}
          {activeTool === 'budget' && <TripBudgetCalculator defaultCity={activeCityName} />}
          {activeTool === 'packing' && <PackingListGenerator />}
          {activeTool === 'lingo' && <LocalLingoTranslator currentCity={activeCityName} />}
          {activeTool === 'spinner' && <SurpriseDestinationSpinner />}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:h-[calc(100vh-72px)] lg:flex-row lg:overflow-hidden">
      <AddToTripModal place={tripModalPlace} onClose={() => setTripModalPlace(null)} />

      {/* Mobile List / Map Switcher */}
      <div className="sticky top-[72px] z-30 flex items-center justify-between gap-3 border-b border-sand bg-canvas px-4 py-2.5 lg:hidden dark:border-night-border dark:bg-night-bg">
        <div className="flex rounded-[12px] border border-sand bg-white p-1 dark:border-night-border dark:bg-night-surface">
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-medium ${
              mobileView === 'list' ? 'bg-forest text-white' : 'text-ink-muted dark:text-night-muted'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setMobileView('map')}
            className={`inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-medium ${
              mobileView === 'map' ? 'bg-forest text-white' : 'text-ink-muted dark:text-night-muted'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Map
          </button>
        </div>

        <button
          type="button"
          onClick={() => switchMode('tools')}
          className="text-xs font-medium text-forest hover:underline dark:text-mustard"
        >
          Planning tools
        </button>
      </div>

      {/* Left Panel: Search, Filters & Listings (38–40% on desktop) */}
      <section
        aria-label="Destination listings"
        className={`flex flex-col border-sand bg-canvas lg:h-full lg:w-[40%] lg:min-w-[400px] lg:max-w-[560px] lg:border-r dark:border-night-border dark:bg-night-bg ${
          mobileView === 'map' ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {/* Fixed Filter Header */}
        <div className="shrink-0 space-y-3.5 border-b border-sand px-4 py-5 text-left sm:px-6 dark:border-night-border">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-normal text-ink sm:text-[28px] dark:text-night-text">
                Explore Your City
              </h1>
              <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted tabular-nums">
                {mode === 'places'
                  ? `${filteredPlaces.length} ${filteredPlaces.length === 1 ? 'place' : 'places'} on map`
                  : `${filteredCities.length} ${filteredCities.length === 1 ? 'city' : 'cities'} on map`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-sand bg-white px-3 py-1.5 text-xs font-medium text-ink transition hover:border-forest/40 hover:text-forest disabled:opacity-60 dark:border-night-border dark:bg-night-surface dark:text-night-text"
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-clay" />
              )}
              {userLocation ? 'Near me' : 'Locate'}
            </button>
          </div>

          {locationError && (
            <p className="rounded-[10px] border border-clay/30 bg-clay-light px-3 py-2 text-xs text-clay-deep dark:bg-clay/10 dark:text-clay">
              {locationError}
            </p>
          )}

          {/* Mode Toggle + Search */}
          <div className="flex items-center gap-2">
            <div className="flex shrink-0 rounded-[12px] border border-sand bg-white p-1 dark:border-night-border dark:bg-night-surface">
              {[
                { id: 'places', label: 'Places' },
                { id: 'cities', label: 'Cities' },
                { id: 'tools', label: 'Tools' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  className={`rounded-[8px] px-3 py-1.5 text-xs font-medium transition ${
                    mode === tab.id
                      ? 'bg-forest text-white'
                      : 'text-ink-muted hover:text-ink dark:text-night-muted dark:hover:text-night-text'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setSelectedId(null);
              }}
              placeholder={mode === 'places' ? 'Search places or cities...' : 'Search cities...'}
              className="flex-1 py-2"
              ariaLabel={mode === 'places' ? 'Search places' : 'Search cities'}
            />
          </div>

          {/* Category Chips (Places mode) or Country + Sort (Cities mode) */}
          {mode === 'places' ? (
            <div className="space-y-2">
              <FilterChips
                options={categories}
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  setSelectedId(null);
                }}
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle dark:text-night-muted">
                  Sorted by
                </span>
                <select
                  aria-label="Sort results"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-[10px] border border-sand bg-white px-2.5 py-1 text-xs font-medium text-ink focus:border-forest focus:outline-none dark:border-night-border dark:bg-night-surface dark:text-night-text"
                >
                  <option value="recommended">Recommended</option>
                  <option value="rating">Highest rated</option>
                  <option value="name">Name A–Z</option>
                  {userLocation && <option value="nearest">Nearest</option>}
                </select>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <select
                aria-label="Filter by country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setSelectedId(null);
                }}
                className="editorial-input max-w-[200px] py-1.5 text-xs"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Sort results"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="shrink-0 rounded-[10px] border border-sand bg-white px-2.5 py-1.5 text-xs font-medium text-ink focus:border-forest focus:outline-none dark:border-night-border dark:bg-night-surface dark:text-night-text"
              >
                <option value="recommended">Recommended</option>
                <option value="name">Name A–Z</option>
                {userLocation && <option value="nearest">Nearest</option>}
              </select>
            </div>
          )}
        </div>

        {/* Scrollable Cards List */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : mode === 'places' ? (
            filteredPlaces.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-sand bg-white/70 px-6 py-14 text-center dark:border-night-border dark:bg-night-surface">
                <p className="font-display text-lg text-ink dark:text-night-text">No places match your search</p>
                <p className="mt-1 text-xs text-ink-muted dark:text-night-muted">
                  Try clearing filters or searching for another city.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                  }}
                  className="btn-secondary mt-4 px-4 py-2 text-xs"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {filteredPlaces.map((attr) => (
                  <div
                    key={attr._id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(attr._id, el);
                      else cardRefs.current.delete(attr._id);
                    }}
                  >
                    <AttractionCard
                      attraction={attr}
                      distanceKm={attr.distanceKm}
                      saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                      onSave={isLoggedIn ? handleToggleFavorite : undefined}
                      selected={selectedId === attr._id}
                      onSelect={() => handleCardSelect(attr._id)}
                      onAddToTrip={setTripModalPlace}
                      compact
                    />
                  </div>
                ))}
              </div>
            )
          ) : filteredCities.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-sand bg-white/70 px-6 py-14 text-center dark:border-night-border dark:bg-night-surface">
              <p className="font-display text-lg text-ink dark:text-night-text">No cities match your search</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCountry('All');
                }}
                className="btn-secondary mt-4 px-4 py-2 text-xs"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {filteredCities.map((city) => (
                <div
                  key={city._id}
                  ref={(el) => {
                    if (el) cardRefs.current.set(city._id, el);
                    else cardRefs.current.delete(city._id);
                  }}
                >
                  <CityCard
                    city={city}
                    selected={selectedId === city._id}
                    onClick={() => handleCardSelect(city._id)}
                    compact
                  />
                </div>
              ))}
            </div>
          )}

          {/* Subtle footer link to planning tools */}
          <div className="mt-6 flex items-center justify-between rounded-[16px] border border-sand bg-white px-4 py-3 text-left dark:border-night-border dark:bg-night-surface">
            <div>
              <p className="text-xs font-semibold text-ink dark:text-night-text">Need help planning?</p>
              <p className="text-[11px] text-ink-muted dark:text-night-muted">Itinerary, budget, packing, and SOS guide.</p>
            </div>
            <button
              type="button"
              onClick={() => switchMode('tools')}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Open tools
            </button>
          </div>
        </div>
      </section>

      {/* Right Panel: Interactive Synchronized Map (60–62% on desktop) */}
      <section
        aria-label="Interactive map panel"
        className={`relative ${
          mobileView === 'list'
            ? 'hidden lg:block lg:h-full lg:flex-1'
            : 'block h-[calc(100vh-132px)] min-h-[420px] w-full shrink-0 lg:h-full lg:min-h-0 lg:flex-1'
        }`}
      >
        <InteractiveMap
          items={mapItems}
          selectedId={selectedId}
          onSelect={handleMarkerSelect}
          userLocation={userLocation}
          markerVariant={mode === 'cities' ? 'clay' : 'forest'}
          className="h-full w-full"
        />

        {/* Selected Item Preview Card / Mobile Bottom Sheet */}
        <AnimatePresence>
          {selectedMapItem && (
            <motion.div
              key={selectedMapItem.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="absolute bottom-5 left-4 right-4 z-[450] mx-auto max-w-md overflow-hidden rounded-[20px] border border-sand bg-white shadow-elevated dark:border-night-border dark:bg-night-surface"
            >
              <div className="flex gap-3.5 p-3.5 text-left">
                <img
                  src={selectedMapItem.imageUrl}
                  alt={selectedMapItem.name}
                  className="h-24 w-24 shrink-0 rounded-[14px] object-cover bg-sand-soft"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate font-display text-lg font-medium text-ink dark:text-night-text">
                        {selectedMapItem.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        aria-label="Close preview"
                        className="rounded-lg p-1 text-ink-muted hover:bg-sand-soft dark:hover:bg-night-elevated"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
                      <MapPin className="h-3 w-3 text-clay" />
                      <span>{selectedMapItem.subtitle}</span>
                      {selectedMapItem.rating && (
                        <span className="ml-1 inline-flex items-center gap-0.5 text-ink tabular-nums dark:text-night-text">
                          · <Star className="h-3 w-3 fill-mustard text-mustard" /> {Number(selectedMapItem.rating).toFixed(1)}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {selectedMapItem.type === 'place' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => navigate(`/places/${selectedMapItem.id}`)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleFavorite(
                              selectedMapItem.id,
                              favorites.includes(selectedMapItem.id)
                            )
                          }
                          aria-label="Toggle saved place"
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] border transition ${
                            favorites.includes(selectedMapItem.id)
                              ? 'border-clay bg-clay text-white'
                              : 'border-sand bg-white text-ink hover:text-clay dark:border-night-border dark:bg-night-elevated dark:text-night-text'
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${favorites.includes(selectedMapItem.id) ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTripModalPlace(selectedMapItem.raw)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Trip
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setSearch(selectedMapItem.name);
                            setSelectedId(null);
                            switchMode('places');
                          }}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          View places
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/hotels?search=${encodeURIComponent(selectedMapItem.name)}`)
                          }
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          Stays
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
