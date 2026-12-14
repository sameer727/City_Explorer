import { motion } from 'framer-motion';
import { MapPin, Star, Sparkles } from 'lucide-react';
import { cityImage, pseudoRating } from '../lib/mock';

export default function CityCard({ city, onClick, onImageClick }) {
  const rating = pseudoRating(city._id);
  const imageUrl = city.imageUrl || cityImage(city.cityName);

  return (
    <motion.article
      tabIndex={0}
      role="button"
      aria-label={`Explore ${city.cityName}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className="group relative overflow-hidden rounded-[2.5rem] border-4 border-[#1E1B4B] bg-white dark:bg-slate-950 shadow-clay cartoon-card text-left flex flex-col cursor-pointer"
      onClick={onClick}
    >
      {/* City Image Header */}
      <div className="relative h-56 overflow-hidden border-b-4 border-[#1E1B4B]">
        <img
          src={imageUrl}
          alt={city.cityName}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = cityImage(city.cityName);
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          onClick={(e) => {
            if (onImageClick) {
              e.stopPropagation();
              onImageClick();
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/85 via-transparent to-transparent" />

        {/* Tier Cartoon Badge */}
        {city.tier && (
          <div className="absolute left-4 top-4 rounded-full border-2 border-[#1E1B4B] bg-cartoon-yellow px-3 py-1 font-display text-[10px] font-black uppercase text-[#1E1B4B] shadow-sm">
            {city.tier} ⭐
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute right-4 top-4 flex items-center gap-1 rounded-full border-2 border-[#1E1B4B] bg-white/95 px-3 py-1 font-display text-xs font-black text-[#1E1B4B] tabular-nums">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{rating}</span>
        </div>

        {/* City Title Overlay */}
        <div className="absolute bottom-4 left-5 right-5 text-white">
          <h3 className="font-display text-2xl font-black tracking-tight drop-shadow flex items-center gap-2">
            {city.cityName} <Sparkles className="h-4 w-4 text-cartoon-yellow opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          </h3>
          <p className="flex items-center gap-1 text-xs font-bold text-sky-200">
            <MapPin className="h-3.5 w-3.5 text-cartoon-pink" />
            {city.country || 'India'}
          </p>
        </div>
      </div>

      {/* Description Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <p className="text-xs font-bold leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
          {city.description}
        </p>

        <div className="mt-4 pt-3 border-t-2 border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] font-black font-display text-cartoon-pink">
            Explore Landmarks →
          </span>
          <span className="w-8 h-8 rounded-full bg-cartoon-yellowSoft border-2 border-[#1E1B4B] flex items-center justify-center font-black text-xs text-[#1E1B4B]">
            ✨
          </span>
        </div>
      </div>
    </motion.article>
  );
}
