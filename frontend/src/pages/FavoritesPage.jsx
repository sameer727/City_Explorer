import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import AttractionCard from '../components/AttractionCard';
import SkeletonCard from '../components/SkeletonCard';
import { attractionApi } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function FavoritesPage() {
  const toast = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    attractionApi
      .favorites()
      .then((res) => setFavorites(res.data || []))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFavorite = async (attractionId, isCurrentlySaved) => {
    try {
      if (isCurrentlySaved) {
        await attractionApi.removeFavorite(attractionId);
        setFavorites((prev) => prev.filter((item) => item._id !== attractionId));
        toast.info('Removed from your wishlist.');
      } else {
        await attractionApi.addFavorite(attractionId);
        toast.success('Added to your wishlist!');
      }
    } catch {
      toast.error('Please sign in to manage your wishlist.');
    }
  };

  return (
    <PageTransition>
      <div className="text-left my-2">
        <div className="mb-6">
          <span className="text-xs font-black uppercase tracking-wider text-cartoon-pink">
            Wishlist & Favorites 💖✨
          </span>
          <h1 className="font-display text-4xl font-black text-[#1E1B4B] dark:text-white mt-1 flex items-center gap-2">
            My Favorites <Sparkles className="h-6 w-6 text-cartoon-yellow" />
          </h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 my-6">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          ) : favorites.length > 0 ? (
            favorites.map((attr) => (
              <AttractionCard
                key={attr._id}
                attraction={attr}
                saved={true}
                onSave={handleToggleFavorite}
              />
            ))
          ) : (
            <div className="col-span-full py-16 px-6 text-center bg-white dark:bg-slate-950 rounded-[2.5rem] border-3 border-[#1E1B4B] shadow-soft">
              <Heart className="h-12 w-12 text-cartoon-pink mx-auto mb-3" />
              <h3 className="font-display font-black text-xl text-[#1E1B4B] dark:text-white">
                Your Wishlist is Empty! 💖
              </h3>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1 mb-5">
                Explore cities and landmarks, then tap the heart button to save places here.
              </p>
              <Link
                to="/explore"
                className="cartoon-btn inline-flex items-center gap-2 rounded-full bg-cartoon-pink px-6 py-2.5 font-display text-xs font-black text-white border-2 border-[#1E1B4B] shadow-clayPink"
              >
                Explore Destinations 🧭
              </Link>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
