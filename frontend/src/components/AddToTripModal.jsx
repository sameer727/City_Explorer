import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, X, Check, MapPin } from 'lucide-react';
import { useTrips } from '../context/TripsContext';
import { useToast } from '../context/ToastContext';

export default function AddToTripModal({ place, onClose }) {
  const { trips, createTrip, addPlaceToTrip } = useTrips();
  const toast = useToast();
  const [newTripName, setNewTripName] = useState('');

  useEffect(() => {
    if (!place) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [place, onClose]);

  const handleCreateAndAdd = (e) => {
    e.preventDefault();
    const trimmed = newTripName.trim();
    if (!trimmed) return;
    const trip = createTrip(trimmed);
    if (trip && place) {
      addPlaceToTrip(trip.id, place);
      toast.success(`Added ${place.name} to "${trip.name}"`);
      setNewTripName('');
      onClose?.();
    }
  };

  const handlePickTrip = (trip) => {
    const alreadyIn = trip.places.some((p) => p._id === place._id);
    if (alreadyIn) {
      toast.info(`${place.name} is already in "${trip.name}"`);
      return;
    }
    addPlaceToTrip(trip.id, place);
    toast.success(`Added ${place.name} to "${trip.name}"`);
    onClose?.();
  };

  return (
    <AnimatePresence>
      {place && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Add ${place.name} to a trip`}
            initial={{ scale: 0.96, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[22px] border border-sand bg-white p-6 text-left shadow-elevated dark:border-night-border dark:bg-night-surface"
          >
            <div className="flex items-start justify-between gap-4 border-b border-sand pb-4 dark:border-night-border">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-medium text-ink dark:text-night-text">
                  Add to trip
                </h3>
                <p className="mt-1 flex items-center gap-1 truncate text-xs text-ink-muted dark:text-night-muted">
                  <MapPin className="h-3.5 w-3.5 text-clay shrink-0" />
                  {place.name} · {place.cityName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-sand-soft hover:text-ink dark:text-night-muted dark:hover:bg-night-elevated"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAndAdd} className="mt-4 flex gap-2">
              <input
                type="text"
                value={newTripName}
                onChange={(e) => setNewTripName(e.target.value)}
                placeholder="New trip name (e.g. Rajasthan Week)"
                aria-label="New trip name"
                className="editorial-input flex-1"
              />
              <button type="submit" className="btn-primary shrink-0 px-4">
                <Plus className="h-4 w-4" />
                Create
              </button>
            </form>

            <div className="mt-5 max-h-56 space-y-2 overflow-y-auto">
              {trips.length === 0 ? (
                <p className="rounded-[14px] border border-dashed border-sand bg-canvas/60 px-4 py-5 text-center text-xs text-ink-muted dark:border-night-border dark:bg-night-elevated/50 dark:text-night-muted">
                  No trips yet. Create your first itinerary above.
                </p>
              ) : (
                trips.map((trip) => {
                  const included = trip.places.some((p) => p._id === place._id);
                  return (
                    <button
                      key={trip.id}
                      type="button"
                      onClick={() => handlePickTrip(trip)}
                      className={`flex w-full items-center justify-between rounded-[14px] border px-4 py-3 text-left transition ${
                        included
                          ? 'border-forest/40 bg-forest-light text-forest dark:border-sage/40 dark:bg-forest/20 dark:text-sage'
                          : 'border-sand bg-white text-ink hover:border-forest/40 hover:bg-canvas dark:border-night-border dark:bg-night-elevated dark:text-night-text'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{trip.name}</p>
                        <p className="text-xs text-ink-muted dark:text-night-muted tabular-nums">
                          {trip.places.length} {trip.places.length === 1 ? 'stop' : 'stops'}
                        </p>
                      </div>
                      {included ? (
                        <Check className="h-4 w-4 shrink-0" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-ink-muted" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            <p className="mt-4 text-[11px] text-ink-subtle dark:text-night-muted">
              Itineraries are saved locally in your browser.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
