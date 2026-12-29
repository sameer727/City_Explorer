import { useEffect, useRef, useState } from 'react';
import { Dices, MapPin, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const DESTINATIONS = [
  { name: 'Udaipur', tagline: 'Lakeside palaces and marble courtyards', country: 'India' },
  { name: 'Leh Ladakh', tagline: 'High-altitude turquoise lakes and mountain passes', country: 'India' },
  { name: 'Hampi', tagline: 'Ancient temple ruins amid sunlit boulders', country: 'India' },
  { name: 'Munnar', tagline: 'Misty Western Ghats tea hills', country: 'India' },
  { name: 'Jaipur', tagline: 'Sandstone forts and vibrant bazaars', country: 'India' },
  { name: 'Alleppey', tagline: 'Quiet backwaters and wooden houseboats', country: 'India' },
  { name: 'Darjeeling', tagline: 'Himalayan ridge views and heritage rail', country: 'India' },
  { name: 'Puducherry', tagline: 'Pastel coastal streets and calm mornings', country: 'India' }
];

export default function SurpriseDestinationSpinner() {
  const navigate = useNavigate();
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const handleSpin = () => {
    clearInterval(intervalRef.current);
    setSpinning(true);
    let count = 0;
    intervalRef.current = setInterval(() => {
      setWinner(DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)]);
      count++;
      if (count > 9) {
        clearInterval(intervalRef.current);
        setSpinning(false);
      }
    }, 95);
  };

  return (
    <div className="rounded-[22px] border border-sand bg-white p-6 text-left shadow-soft sm:p-8 dark:border-night-border dark:bg-night-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sand pb-5 dark:border-night-border">
        <div>
          <h3 className="font-display text-2xl font-normal text-ink dark:text-night-text">
            Destination spinner
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted dark:text-night-muted">
            Undecided where to go next? Let chance pick a destination.
          </p>
        </div>

        <button type="button" onClick={handleSpin} disabled={spinning} className="btn-primary">
          <Dices className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
          {spinning ? 'Picking…' : 'Surprise me'}
        </button>
      </div>

      <div className="mt-6">
        <AnimatePresence mode="wait">
          {winner ? (
            <motion.div
              key={winner.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-sand bg-canvas p-6 dark:border-night-border dark:bg-night-elevated"
            >
              <div>
                <p className="flex items-center gap-1 text-xs font-medium text-clay">
                  <MapPin className="h-3.5 w-3.5" />
                  {winner.country}
                </p>
                <h4 className="mt-1 font-display text-3xl font-normal text-ink dark:text-night-text">
                  {winner.name}
                </h4>
                <p className="mt-1 text-sm text-ink-muted dark:text-night-muted">
                  {winner.tagline}
                </p>
              </div>
              {!spinning && (
                <button
                  type="button"
                  onClick={() => navigate(`/explore?search=${encodeURIComponent(winner.name)}`)}
                  className="btn-primary"
                >
                  Explore {winner.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          ) : (
            <div className="rounded-[18px] border border-dashed border-sand bg-canvas/60 p-8 text-center text-sm text-ink-muted dark:border-night-border dark:bg-night-elevated/50 dark:text-night-muted">
              Press <strong>Surprise me</strong> above to reveal your next destination.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
