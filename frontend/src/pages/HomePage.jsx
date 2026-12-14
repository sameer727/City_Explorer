import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Compass, Hotel } from 'lucide-react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { cityApi, attractionApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import CityCard from '../components/CityCard';
import AttractionCard from '../components/AttractionCard';
import SkeletonCard from '../components/SkeletonCard';
import PageTransition from '../components/PageTransition';
import SurpriseDestinationSpinner from '../components/SurpriseDestinationSpinner';

export default function HomePage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [searchParams] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [attractions, setAttractions] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [citiesResponse, attractionsResponse] = await Promise.all([
          cityApi.list(),
          attractionApi.list().catch(() => ({ data: [] }))
        ]);

        setCities(citiesResponse.data || []);
        setAttractions((attractionsResponse.data || []).slice(0, 6));

        if (isLoggedIn) {
          const favRes = await attractionApi.favorites().catch(() => ({ data: [] }));
          setFavorites((favRes.data || []).map((f) => f._id));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isLoggedIn]);

  const filteredCities = cities
    .filter((city) => city.cityName.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 6);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(search)}`);
  };

  return (
    <PageTransition>
      {/* Cartoon Hero Banner */}
      <section className="relative overflow-hidden rounded-[2.8rem] border-4 border-[#1E1B4B] shadow-clay my-2 bg-gradient-to-r from-cartoon-pink via-cartoon-purple to-cartoon-blue p-8 sm:p-12 text-white text-center">
        {/* Subtle Floating Accent */}
        <div aria-hidden="true" className="hidden sm:block absolute bottom-6 right-10 text-4xl animate-float">✨</div>

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-[#1E1B4B] bg-cartoon-yellow px-4 py-1.5 font-display text-xs font-black uppercase text-[#1E1B4B] shadow-clayYellow"
          >
            <Sparkles className="h-4 w-4" /> Cartoon Travel Discovery 🚀
          </motion.div>

          <h1 className="font-display text-4xl font-black sm:text-6xl tracking-tight drop-shadow-md text-white">
            Cities, Stays, & Stories Worth The Trip! 🌴
          </h1>

          <p className="mt-4 text-sm sm:text-base font-bold text-white/95 max-w-xl leading-relaxed">
            Explore handpicked destinations, iconic landmarks, live weather, and smart travel tools built for every journey.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="mt-8 w-full max-w-xl">
            <div className="relative flex items-center bg-white rounded-full border-3 border-[#1E1B4B] shadow-clay font-bold p-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your next getaway (e.g. Udaipur, Paris, Tokyo)..."
                aria-label="Search destinations"
                className="w-full bg-transparent px-5 py-3 text-xs font-bold text-[#1E1B4B] focus:outline-none"
              />
              <button
                type="submit"
                className="cartoon-btn px-6 py-3 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shrink-0"
              >
                Search 🔍
              </button>
            </div>
          </form>

          {/* Quick Nav Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore"
              className="cartoon-btn inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-display text-xs font-black text-[#1E1B4B] border-2 border-[#1E1B4B] shadow-sm"
            >
              <Compass className="h-4 w-4 text-cartoon-pink" /> Explore Cities
            </Link>
            <Link
              to="/hotels"
              className="cartoon-btn inline-flex items-center gap-2 rounded-full bg-cartoon-yellow px-5 py-2.5 font-display text-xs font-black text-[#1E1B4B] border-2 border-[#1E1B4B] shadow-clayYellow"
            >
              <Hotel className="h-4 w-4" /> Book Hotels
            </Link>
          </div>
        </div>
      </section>

      {/* Surprise Destination Spinner Section */}
      <SurpriseDestinationSpinner />

      {/* Popular Cities Section */}
      <section className="my-10 text-left">
        <div className="mb-6 flex items-end justify-between border-b-4 border-indigo-100 dark:border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-cartoon-pink">
              Popular Now 🔥
            </span>
            <h2 className="font-display text-3xl font-black text-[#1E1B4B] dark:text-white mt-1">
              Top Destinations
            </h2>
          </div>
          <Link to="/explore" className="inline-flex items-center gap-1 font-display text-xs font-black text-sky-600 dark:text-cartoon-blue hover:underline">
            View All Cities <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} tall />)
          ) : filteredCities.length ? (
            filteredCities.map((city) => (
              <CityCard
                key={city._id}
                city={city}
                onClick={() => navigate(`/explore?search=${encodeURIComponent(city.cityName)}`)}
              />
            ))
          ) : (
            <p className="font-display font-bold text-slate-500">No matching cities found 🔍</p>
          )}
        </div>
      </section>

      {/* Curated Attractions Section */}
      <section className="my-10 text-left">
        <div className="mb-6 flex items-end justify-between border-b-4 border-indigo-100 dark:border-slate-800 pb-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-cartoon-purple">
              Must Visit Picks 🏰
            </span>
            <h2 className="font-display text-3xl font-black text-[#1E1B4B] dark:text-white mt-1">
              Featured Landmarks
            </h2>
          </div>
          <Link to="/explore?tab=landmarks" className="inline-flex items-center gap-1 font-display text-xs font-black text-cartoon-pink hover:underline">
            Explore All Landmarks <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          ) : attractions.length ? (
            attractions.map((attr) => (
              <AttractionCard
                key={attr._id}
                attraction={attr}
                saved={isLoggedIn ? favorites.includes(attr._id) : undefined}
              />
            ))
          ) : (
            <div className="col-span-full p-8 text-center bg-white dark:bg-slate-950 rounded-3xl border-2 border-[#1E1B4B]">
              <p className="font-display font-bold text-slate-500">No featured landmarks available right now.</p>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
