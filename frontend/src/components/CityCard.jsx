import { MapPin, ArrowUpRight } from 'lucide-react';
import { cityImage } from '../lib/mock';

export default function CityCard({ city, onClick, onImageClick, selected = false, compact = false }) {
  const imageUrl = city.imageUrl || cityImage(city.cityName);

  return (
    <article
      tabIndex={0}
      role="button"
      aria-label={`Explore ${city.cityName}`}
      aria-pressed={selected}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`editorial-card editorial-card-interactive group flex h-full cursor-pointer flex-col overflow-hidden text-left ${
        selected ? 'border-forest ring-2 ring-forest/20 dark:border-mustard dark:ring-mustard/25' : ''
      }`}
    >
      <div className={`relative overflow-hidden bg-sand-soft ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
        <img
          src={imageUrl}
          alt={`${city.cityName}, ${city.country || 'India'}`}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = cityImage(city.cityName);
          }}
          onClick={(e) => {
            if (onImageClick) {
              e.stopPropagation();
              onImageClick();
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        {city.tier && (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium text-ink shadow-soft backdrop-blur-sm">
            {city.tier}
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col justify-between ${compact ? 'p-4' : 'p-5'}`}>
        <div>
          <p className="flex items-center gap-1 text-xs font-medium text-ink-muted dark:text-night-muted">
            <MapPin className="h-3.5 w-3.5 text-clay" />
            <span>{city.country || 'India'}</span>
          </p>
          <h3 className={`mt-1.5 font-display font-medium text-ink dark:text-night-text ${compact ? 'text-lg' : 'text-xl'}`}>
            {city.cityName}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-night-muted">
            {city.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-sand/70 pt-3 text-xs font-medium text-forest dark:border-night-border dark:text-sage">
          <span>Explore city</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </article>
  );
}
