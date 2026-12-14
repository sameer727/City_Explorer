import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Star, Heart } from 'lucide-react';
import { attractionImage, pseudoRating } from '../lib/mock';
import { attractionApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AttractionCard({ attraction, distanceKm, saved, onSave }) {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const [localSaved, setLocalSaved] = useState(Boolean(saved));
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (saved !== undefined) {
      setLocalSaved(Boolean(saved));
    }
  }, [saved]);

  const rating = attraction.rating ? Number(attraction.rating).toFixed(1) : pseudoRating(attraction._id);
  const imageUrl = attraction.imageUrl || attractionImage(attraction.name);
  const isSaved = saved !== undefined ? Boolean(saved) : localSaved;

  const handleCardClick = () => {
    navigate(`/places/${attraction._id}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();
    if (toggling) return;

    if (onSave) {
      setToggling(true);
      try {
        await onSave(attraction._id, isSaved);
      } finally {
        setToggling(false);
      }
      return;
    }

    if (!isLoggedIn) {
      toast.info('Sign in to save places to your wishlist.');
      navigate('/login');
      return;
    }

    setToggling(true);
    try {
      if (isSaved) {
        await attractionApi.removeFavorite(attraction._id);
        setLocalSaved(false);
        toast.info(`Removed ${attraction.name} from wishlist.`);
      } else {
        await attractionApi.addFavorite(attraction._id);
        setLocalSaved(true);
        toast.success(`Saved ${attraction.name} to wishlist!`);
      }
    } catch {
      toast.error('Could not update wishlist. Please sign in again.');
    } finally {
      setToggling(false);
    }
  };

  return (
    <motion.article
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${attraction.name} in ${attraction.cityName}`}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className="group relative overflow-hidden rounded-[2.2rem] border-4 border-[#1E1B4B] bg-white dark:bg-slate-950 shadow-clay cartoon-card text-left flex flex-col cursor-pointer"
    >
      <div className="relative h-48 overflow-hidden border-b-4 border-[#1E1B4B]">
        <img
          src={imageUrl}
          alt={attraction.name}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = attractionImage(attraction.name);
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/75 via-transparent to-transparent" />

        {/* Category Badge */}
        {attraction.category && (
          <div className="absolute left-3 top-3 rounded-full border-2 border-[#1E1B4B] bg-cartoon-pink px-3 py-1 font-display text-[10px] font-black uppercase text-white shadow-clayPink">
            {attraction.category}
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full border-2 border-[#1E1B4B] bg-white px-3 py-1 font-display text-xs font-black text-[#1E1B4B] tabular-nums">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{rating}</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display text-lg font-black text-[#1E1B4B] dark:text-white line-clamp-1">
            {attraction.name}
          </h3>

          <p className="mt-1 flex items-center gap-1 text-xs font-extrabold text-sky-600 dark:text-cartoon-blue">
            <MapPin className="h-3.5 w-3.5 text-cartoon-pink shrink-0" />
            <span>{attraction.cityName}</span>
            {typeof distanceKm === 'number' && (
              <span className="ml-1 text-[10px] text-emerald-700 dark:text-emerald-400 font-black tabular-nums">
                · {distanceKm.toFixed(1)} km away
              </span>
            )}
          </p>

          <p className="mt-2 text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {attraction.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t-2 border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-black font-display text-cartoon-purple">
            View Landmark Details →
          </span>
          <button
            type="button"
            disabled={toggling}
            onClick={handleFavoriteClick}
            aria-label={isSaved ? `Remove ${attraction.name} from wishlist` : `Save ${attraction.name} to wishlist`}
            className={`w-8 h-8 rounded-full border-2 border-[#1E1B4B] flex items-center justify-center transition cartoon-btn ${
              isSaved
                ? 'bg-cartoon-pink text-white'
                : 'bg-cartoon-pinkSoft text-cartoon-pink hover:bg-cartoon-pink hover:text-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
