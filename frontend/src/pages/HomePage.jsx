import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  MapPin,
  Search,
  Navigation,
  Calculator,
  Backpack,
  MessageSquare,
  ShieldAlert,
  Dices,
  Route
} from 'lucide-react';
import { attractionApi, cityApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { cityImage } from '../lib/mock';
import PageTransition from '../components/PageTransition';
import CityCard from '../components/CityCard';
import AttractionCard from '../components/AttractionCard';
import SkeletonCard from '../components/SkeletonCard';
import AddToTripModal from '../components/AddToTripModal';

export default function HomePage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [cities, setCities] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tripModalPlace, setTripModalPlace] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [citiesRes, attractionsRes] = await Promise.all([
          cityApi.list().catch(() => ({ data: [] })),
          attractionApi.list().catch(() => ({ data: [] }))
        ]);
        if (cancelled) return;
        setCities(citiesRes.data || []);
        setAttractions(attractionsRes.data || []);

        if (isLoggedIn) {
          const favRes = await attractionApi.favorites().catch(() => ({ data: [] }));
          if (!cancelled) setFavorites((favRes.data || []).map((f) => f._id));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [isLoggedIn]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/explore?search=${encodeURIComponent(q)}` : '/explore');
  };

  const heroPrimary = useMemo(
    () => cities.find((c) => c.cityName === 'Udaipur') || cities[0],
    [cities]
  );
  const heroSecondary = useMemo(
    () => cities.find((c) => c.cityName === 'Leh Ladakh') || cities[1],
    [cities]
  );
  const heroTertiary = useMemo(
    () => cities.find((c) => c.cityName === 'Alleppey') || cities[2],
    [cities]
  );

  const trendingCities = useMemo(() => {
    const names = ['Jaipur', 'Udaipur', 'Munnar', 'Leh Ladakh', 'Goa', 'Paris'];
    const picked = names
      .map((n) => cities.find((c) => c.cityName.toLowerCase() === n.toLowerCase()))
      .filter(Boolean);
    return picked.length >= 4 ? picked : cities.slice(0, 6);
  }, [cities]);

  const popularPlaces = useMemo(() => attractions.slice(0, 4), [attractions]);
  const naturePlaces = useMemo(
    () => attractions.filter((a) => a.category === 'Nature').slice(0, 3),
    [attractions]
  );
  const heritagePlaces = useMemo(
    () => attractions.filter((a) => a.category === 'Historical' || a.category === 'Spiritual').slice(0, 3),
    [attractions]
  );

  const editorialCity = useMemo(
    () => cities.find((c) => c.cityName === 'Hampi') || cities[7] || cities[0],
    [cities]
  );
  const editorialCitySecond = useMemo(
    () => cities.find((c) => c.cityName === 'Darjeeling') || cities[12] || cities[1],
    [cities]
  );

  const toolLinks = [
    { label: 'Itinerary builder', desc: 'Day-by-day city plans', icon: Route, to: '/explore?tab=tools&tool=itinerary' },
    { label: 'Budget calculator', desc: 'Multi-currency estimates', icon: Calculator, to: '/explore?tab=tools&tool=budget' },
    { label: 'Packing checklist', desc: 'Presets & custom items', icon: Backpack, to: '/explore?tab=tools&tool=packing' },
    { label: 'Street lingo', desc: 'Local phrases with audio', icon: MessageSquare, to: '/explore?tab=tools&tool=lingo' },
    { label: 'Survival & SOS', desc: 'Helplines & transit tips', icon: ShieldAlert, to: '/explore?tab=tools&tool=itinerary' },
    { label: 'Destination spinner', desc: 'Pick your next escape', icon: Dices, to: '/explore?tab=tools&tool=spinner' }
  ];

  return (
    <PageTransition>
      <AddToTripModal place={tripModalPlace} onClose={() => setTripModalPlace(null)} />

      {/* Editorial Hero */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:px-8 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
          <div className="max-w-xl text-left">
            <h1 className="font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] text-ink sm:text-5xl lg:text-[3.75rem] dark:text-night-text">
              Discover the city beyond the ordinary.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-ink-muted sm:text-[17px] dark:text-night-muted">
              Find hidden gems, explore local favourites, discover beautiful places, and create experiences worth remembering.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-2.5 rounded-[18px] border border-sand bg-white p-2 shadow-card sm:flex-row sm:items-center dark:border-night-border dark:bg-night-surface"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-1.5">
                <Search className="h-4 w-4 shrink-0 text-ink-muted dark:text-night-muted" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search a city, landmark, or vibe..."
                  aria-label="Search destinations"
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none dark:text-night-text"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0 px-6 py-2.5">
                Explore
              </button>
            </form>

            {/* Secondary Hero Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/explore?view=map" className="btn-secondary">
                <Compass className="h-4 w-4 text-forest dark:text-mustard" />
                Discover the map
              </Link>
              <button
                type="button"
                onClick={() => navigate('/explore?autoLocate=1')}
                className="inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-sand-soft hover:text-ink dark:text-night-muted dark:hover:bg-night-surface dark:hover:text-night-text"
              >
                <Navigation className="h-4 w-4 text-clay" />
                Explore near me
              </button>
            </div>
          </div>

          {/* Editorial Asymmetric Photography Collage */}
          <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate(heroPrimary ? `/explore?search=${encodeURIComponent(heroPrimary.cityName)}` : '/explore')}
              className="group relative col-span-7 aspect-[3/4] overflow-hidden rounded-[22px] border border-sand bg-sand-soft text-left shadow-card dark:border-night-border"
            >
              <img
                src={heroPrimary?.imageUrl || cityImage('Udaipur')}
                alt={heroPrimary ? `${heroPrimary.cityName}, ${heroPrimary.country}` : 'Udaipur'}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="font-display text-xl font-medium sm:text-2xl">
                  {heroPrimary?.cityName || 'Udaipur'}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-white/85">
                  <MapPin className="h-3.5 w-3.5" />
                  {heroPrimary?.country || 'India'}
                </p>
              </div>
            </button>

            <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={() => navigate(heroSecondary ? `/explore?search=${encodeURIComponent(heroSecondary.cityName)}` : '/explore')}
                className="group relative flex-1 overflow-hidden rounded-[22px] border border-sand bg-sand-soft text-left shadow-card dark:border-night-border"
              >
                <img
                  src={heroSecondary?.imageUrl || cityImage('Leh Ladakh')}
                  alt={heroSecondary ? `${heroSecondary.cityName}, ${heroSecondary.country}` : 'Leh Ladakh'}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                  <p className="font-display text-lg font-medium leading-tight">
                    {heroSecondary?.cityName || 'Leh Ladakh'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate(heroTertiary ? `/explore?search=${encodeURIComponent(heroTertiary.cityName)}` : '/explore')}
                className="group relative flex-1 overflow-hidden rounded-[22px] border border-sand bg-sand-soft text-left shadow-card dark:border-night-border"
              >
                <img
                  src={heroTertiary?.imageUrl || cityImage('Alleppey')}
                  alt={heroTertiary ? `${heroTertiary.cityName}, ${heroTertiary.country}` : 'Alleppey'}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                  <p className="font-display text-lg font-medium leading-tight">
                    {heroTertiary?.cityName || 'Alleppey'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Destinations */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="text-left">
            <h2 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
              Trending destinations
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm text-ink-muted dark:text-night-muted">
              Places travelers are exploring across India and around the globe.
            </p>
          </div>
          <Link to="/explore?tab=cities" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline dark:text-mustard">
            View all {cities.length || ''} cities <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} tall />)
            : trendingCities.map((city) => (
                <CityCard
                  key={city._id}
                  city={city}
                  onClick={() => navigate(`/explore?tab=cities&search=${encodeURIComponent(city.cityName)}`)}
                />
              ))}
        </div>
      </section>

      {/* Popular Places */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="text-left">
            <h2 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
              Popular places
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm text-ink-muted dark:text-night-muted">
              Iconic landmarks, coastal promenades, and timeless architecture.
            </p>
          </div>
          <Link to="/explore?tab=places" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline dark:text-mustard">
            Browse all {attractions.length || ''} places <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : popularPlaces.map((attr) => (
                <AttractionCard
                  key={attr._id}
                  attraction={attr}
                  saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                  onAddToTrip={setTripModalPlace}
                />
              ))}
        </div>
      </section>

      {/* Editorial Feature Spread */}
      {editorialCity && (
        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[26px] border border-sand bg-white shadow-soft dark:border-night-border dark:bg-night-surface">
            <div className="grid lg:grid-cols-2">
              <div className="aspect-[4/3] overflow-hidden bg-sand-soft lg:aspect-auto lg:min-h-[420px]">
                <img
                  src={editorialCity.imageUrl || cityImage(editorialCity.cityName)}
                  alt={editorialCity.cityName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 text-left sm:p-12 lg:p-16">
                <p className="flex items-center gap-1.5 text-xs font-medium text-clay">
                  <MapPin className="h-3.5 w-3.5" />
                  {editorialCity.country || 'India'}
                </p>
                <h2 className="mt-3 font-display text-3xl font-normal leading-tight text-ink sm:text-4xl dark:text-night-text">
                  Featured story: {editorialCity.cityName}
                </h2>
                <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-ink-muted dark:text-night-muted">
                  {editorialCity.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/explore?search=${encodeURIComponent(editorialCity.cityName)}`)}
                    className="btn-primary"
                  >
                    Explore {editorialCity.cityName}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/hotels?search=${encodeURIComponent(editorialCity.cityName)}`)}
                    className="btn-secondary"
                  >
                    Find stays
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Nature & Outdoor Experiences */}
      {naturePlaces.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="text-left">
              <h2 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
                Nature &amp; outdoor escapes
              </h2>
              <p className="mt-2 max-w-[60ch] text-sm text-ink-muted dark:text-night-muted">
                Tea hills, alpine valleys, backwaters, and sunlit coasts.
              </p>
            </div>
            <Link to="/explore?tab=places&category=Nature" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline dark:text-mustard">
              See nature spots <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {naturePlaces.map((attr) => (
              <AttractionCard
                key={attr._id}
                attraction={attr}
                saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                onAddToTrip={setTripModalPlace}
              />
            ))}
          </div>
        </section>
      )}

      {/* Heritage & Hidden Gems */}
      {heritagePlaces.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="text-left">
              <h2 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
                Heritage &amp; sacred spaces
              </h2>
              <p className="mt-2 max-w-[60ch] text-sm text-ink-muted dark:text-night-muted">
                Centuries-old forts, riverfront ghats, and quiet temples.
              </p>
            </div>
            <Link to="/explore?tab=places&category=Historical" className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline dark:text-mustard">
              See heritage places <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {heritagePlaces.map((attr) => (
              <AttractionCard
                key={attr._id}
                attraction={attr}
                saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
                onAddToTrip={setTripModalPlace}
              />
            ))}
          </div>
        </section>
      )}

      {/* Second Asymmetric Feature */}
      {editorialCitySecond && editorialCitySecond._id !== editorialCity?._id && (
        <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[26px] border border-sand bg-forest text-white shadow-soft dark:border-night-border">
            <div className="grid lg:grid-cols-[1fr_1.1fr]">
              <div className="order-2 flex flex-col justify-center p-8 text-left sm:p-12 lg:order-1 lg:p-16">
                <p className="flex items-center gap-1.5 text-xs font-medium text-mustard">
                  <MapPin className="h-3.5 w-3.5" />
                  {editorialCitySecond.country || 'India'}
                </p>
                <h2 className="mt-3 font-display text-3xl font-normal leading-tight sm:text-4xl">
                  Slow travel in {editorialCitySecond.cityName}
                </h2>
                <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-white/80">
                  {editorialCitySecond.description}
                </p>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => navigate(`/explore?search=${encodeURIComponent(editorialCitySecond.cityName)}`)}
                    className="inline-flex items-center gap-2 rounded-[12px] bg-mustard px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-mustard/90"
                  >
                    Open on the map
                    <Compass className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="order-1 aspect-[4/3] overflow-hidden bg-forest-hover lg:order-2 lg:aspect-auto lg:min-h-[380px]">
                <img
                  src={editorialCitySecond.imageUrl || cityImage(editorialCitySecond.cityName)}
                  alt={editorialCitySecond.cityName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Travel Planning Tools Strip */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 text-left">
          <h2 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
            Plan your journey
          </h2>
          <p className="mt-2 max-w-[60ch] text-sm text-ink-muted dark:text-night-muted">
            Practical tools built right into your exploration workflow.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toolLinks.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.label}
                to={tool.to}
                className="editorial-card editorial-card-interactive flex items-center gap-4 p-5 text-left"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-sage-light text-forest dark:bg-night-elevated dark:text-mustard">
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-sm font-semibold text-ink dark:text-night-text">
                    {tool.label}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">
                    {tool.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </PageTransition>
  );
}
