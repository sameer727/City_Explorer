import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Heart, Plus } from 'lucide-react';
import { attractionImage } from '../lib/mock';
import { attractionApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AttractionCard({
  attraction,
  distanceKm,
  saved,
  onSave,
  onSelect,
  onAddToTrip,
  selected = false,
  compact = false
}) {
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

  const hasRealRating = typeof attraction.rating === 'number' && Number.isFinite(attraction.rating);
  const ratingLabel = hasRealRating ? attraction.rating.toFixed(1) : null;
  const imageUrl = attraction.imageUrl || attractionImage(attraction.name);
  const isSaved = saved !== undefined ? Boolean(saved) : localSaved;

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(attraction);
      return;
    }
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
        toast.info(`Removed ${attraction.name} from saved places.`);
      } else {
        await attractionApi.addFavorite(attraction._id);
        setLocalSaved(true);
        toast.success(`Saved ${attraction.name}.`);
      }
    } catch {
      toast.error('Could not update saved places. Please sign in again.');
    } finally {
      setToggling(false);
    }
  };

  const handleTripClick = (e) => {
    e.stopPropagation();
    onAddToTrip?.(attraction);
  };

  return (
    <article
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View ${attraction.name} in ${attraction.cityName}`}
      aria-pressed={onSelect ? selected : undefined}
      className={`editorial-card editorial-card-interactive group flex h-full cursor-pointer flex-col overflow-hidden text-left ${
        selected ? 'border-forest ring-2 ring-forest/20 dark:border-mustard dark:ring-mustard/25' : ''
      }`}
    >
      <div className={`relative overflow-hidden bg-sand-soft ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        <img
          src={imageUrl}
          alt={`${attraction.name}, ${attraction.cityName}`}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = attractionImage(attraction.name);
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {attraction.category && (
          <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium text-ink shadow-soft backdrop-blur-sm">
            {attraction.category}
          </span>
        )}

        <button
          type="button"
          disabled={toggling}
          onClick={handleFavoriteClick}
          aria-label={isSaved ? `Remove ${attraction.name} from saved places` : `Save ${attraction.name}`}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-soft backdrop-blur-sm transition ${
            isSaved
              ? 'bg-clay text-white'
              : 'bg-white/92 text-ink hover:bg-white hover:text-clay'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.8} />
        </button>
      </div>

      <div className={`flex flex-1 flex-col justify-between ${compact ? 'p-4' : 'p-5'}`}>
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className={`line-clamp-1 font-display font-medium text-ink dark:text-night-text ${compact ? 'text-base' : 'text-lg'}`}>
              {attraction.name}
            </h3>
            {ratingLabel && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink tabular-nums dark:text-night-text">
                <Star className="h-3.5 w-3.5 fill-mustard text-mustard" />
                {ratingLabel}
              </span>
            )}
          </div>

          <p className="mt-1 flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-clay" />
            <span>{attraction.cityName}</span>
            {typeof distanceKm === 'number' && (
              <span className="tabular-nums text-forest dark:text-sage">
                · {distanceKm.toFixed(1)} km
              </span>
            )}
          </p>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
            {attraction.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-sand/70 pt-3 dark:border-night-border">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/places/${attraction._id}`);
            }}
            className="text-xs font-medium text-forest hover:underline dark:text-sage"
          >
            View details
          </button>

          {onAddToTrip && (
            <button
              type="button"
              onClick={handleTripClick}
              aria-label={`Add ${attraction.name} to a trip`}
              className="inline-flex items-center gap-1 rounded-[10px] border border-sand bg-canvas px-2.5 py-1 text-xs font-medium text-ink transition hover:border-forest/40 hover:bg-forest-light hover:text-forest dark:border-night-border dark:bg-night-elevated dark:text-night-text"
            >
              <Plus className="h-3.5 w-3.5" />
              Trip
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
