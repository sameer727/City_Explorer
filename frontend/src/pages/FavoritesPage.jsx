import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import AttractionCard from '../components/AttractionCard';
import SkeletonCard from '../components/SkeletonCard';
import AddToTripModal from '../components/AddToTripModal';
import { attractionApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function FavoritesPage() {
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tripModalPlace, setTripModalPlace] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavorites([]);
      setLoading(false);
      return;
    }
    attractionApi
      .favorites()
      .then((res) => setFavorites(res.data || []))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  }, [isLoggedIn]);

  const handleToggleFavorite = async (attractionId, isCurrentlySaved) => {
    try {
      if (isCurrentlySaved) {
        await attractionApi.removeFavorite(attractionId);
        setFavorites((prev) => prev.filter((item) => item._id !== attractionId));
        toast.info('Removed from saved places.');
      }
    } catch {
      toast.error('Please sign in to manage saved places.');
    }
  };

  return (
    <PageTransition>
      <AddToTripModal place={tripModalPlace} onClose={() => setTripModalPlace(null)} />

      <div className="mx-auto max-w-[1440px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <div className="border-b border-sand pb-6 dark:border-night-border">
          <h1 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
            Saved places
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
            Destinations you bookmarked to revisit or add to an upcoming trip.
          </p>
        </div>

        <div className="mt-8">
          {!isLoggedIn ? (
            <div className="mx-auto max-w-md rounded-[22px] border border-dashed border-sand bg-white p-10 text-center dark:border-night-border dark:bg-night-surface">
              <Heart className="mx-auto h-9 w-9 text-clay" strokeWidth={1.6} />
              <h2 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                Sign in to view saved places
              </h2>
              <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                Your bookmarked landmarks sync to your account so you can revisit them anytime.
              </p>
              <Link to="/login" className="btn-primary mt-6">
                Sign in
              </Link>
            </div>
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : favorites.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((attr) => (
                <AttractionCard
                  key={attr._id}
                  attraction={attr}
                  saved={true}
                  onSave={handleToggleFavorite}
                  onAddToTrip={setTripModalPlace}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-[22px] border border-dashed border-sand bg-white p-10 text-center dark:border-night-border dark:bg-night-surface">
              <Heart className="mx-auto h-9 w-9 text-clay" strokeWidth={1.6} />
              <h2 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                No saved places yet
              </h2>
              <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                Tap the heart icon on any landmark while exploring to save it here.
              </p>
              <Link to="/explore" className="btn-primary mt-6">
                <Compass className="h-4 w-4" />
                Explore places
              </Link>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
