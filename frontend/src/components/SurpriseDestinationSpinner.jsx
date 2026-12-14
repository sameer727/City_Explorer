import { useEffect, useRef, useState } from 'react';
import { Sparkles, MapPin, ArrowRight, Dices } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const DESTINATIONS = [
  { name: 'Udaipur', tagline: 'The Romantic City of Lakes 🏰', country: 'India', mood: 'Romantic', color: 'bg-cartoon-pink' },
  { name: 'Goa', tagline: 'Sun, Sand, & Coastal Waves 🏖️', country: 'India', mood: 'Beach', color: 'bg-cartoon-blue' },
  { name: 'Amritsar', tagline: 'Holiest Golden Temple Shrine 🕌', country: 'India', mood: 'Spiritual', color: 'bg-cartoon-yellow text-[#1E1B4B]' },
  { name: 'Jaipur', tagline: 'Royal Pink Forts & Palaces 👑', country: 'India', mood: 'Heritage', color: 'bg-cartoon-purple' },
  { name: 'Paris', tagline: 'The City of Light & Art 🗼', country: 'France', mood: 'Luxury', color: 'bg-cartoon-pink' },
  { name: 'Tokyo', tagline: 'Futuristic Skyscrapers & Temples ⛩️', country: 'Japan', mood: 'Adventure', color: 'bg-cartoon-mint text-[#1E1B4B]' },
  { name: 'Varanasi', tagline: 'Ancient Sacred Ghats on the Ganges 🪔', country: 'India', mood: 'Spiritual', color: 'bg-cartoon-yellow text-[#1E1B4B]' },
  { name: 'Dubai', tagline: 'Skyline Wonders & Desert Dunes 🌆', country: 'UAE', mood: 'Luxury', color: 'bg-cartoon-blue' }
];

export default function SurpriseDestinationSpinner() {
  const navigate = useNavigate();
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleSpin = () => {
    clearInterval(intervalRef.current);
    setSpinning(true);

    let count = 0;
    intervalRef.current = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * DESTINATIONS.length);
      setWinner(DESTINATIONS[randomIdx]);
      count++;

      if (count > 10) {
        clearInterval(intervalRef.current);
        setSpinning(false);
      }
    }, 95);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className="p-6 sm:p-8 rounded-[2.5rem] bg-gradient-to-r from-cartoon-pinkSoft via-cartoon-purpleSoft to-cartoon-blueSoft border-4 border-[#1E1B4B] shadow-clay text-left my-6 relative overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-[#1E1B4B]/20 pb-4 mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-cartoon-pink">
            Can’t Decide Where To Go? 🎡
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-black text-[#1E1B4B] flex items-center gap-2 mt-1">
            Surprise Destination Spinner{' '}
            <Dices className={`h-6 w-6 text-amber-600 ${spinning ? 'animate-spin' : ''}`} />
          </h3>
        </div>

        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="cartoon-btn px-6 py-3 rounded-full bg-cartoon-yellow text-[#1E1B4B] font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayYellow flex items-center gap-2 disabled:opacity-70"
        >
          <Sparkles className="h-4 w-4" />
          {spinning ? 'Spinning Wheel...' : 'Spin & Surprise Me! 🎲'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {winner ? (
          <motion.div
            key={winner.name}
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border-4 border-[#1E1B4B] shadow-clay flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <span className={`px-3 py-1 rounded-full text-white font-display text-[10px] font-black uppercase border-2 border-[#1E1B4B] ${winner.color}`}>
                Mood: {winner.mood} ✨
              </span>
              <h4 className="font-display text-3xl font-black text-[#1E1B4B] dark:text-white mt-2 flex items-center gap-2">
                {winner.name} <MapPin className="h-5 w-5 text-cartoon-pink" />
              </h4>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                {winner.tagline} · {winner.country}
              </p>
            </div>

            {!spinning && (
              <button
                type="button"
                onClick={() => navigate(`/explore?search=${encodeURIComponent(winner.name)}`)}
                className="cartoon-btn px-6 py-3 rounded-full bg-cartoon-pink text-white font-display font-black text-xs border-2 border-[#1E1B4B] shadow-clayPink flex items-center gap-2"
              >
                Explore {winner.name} Now <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </motion.div>
        ) : (
          <div className="p-8 text-center bg-white/75 dark:bg-slate-900/75 rounded-[2rem] border-2 border-[#1E1B4B]">
            <p className="font-display font-black text-sm text-[#1E1B4B] dark:text-white">
              Click "Spin & Surprise Me!" above to reveal your next travel adventure! 🎲✈️
            </p>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
