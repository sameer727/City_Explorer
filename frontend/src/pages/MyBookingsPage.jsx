import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Compass,
  Hotel,
  MapPin,
  Plus,
  Route,
  Trash2,
  Users,
  X
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import InteractiveMap from '../components/InteractiveMap';
import SkeletonCard from '../components/SkeletonCard';
import { bookingApi } from '../lib/api';
import { getAttractionCoords } from '../lib/coordinates';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripsContext';
import { useToast } from '../context/ToastContext';

export default function MyBookingsPage({ defaultTab = 'trips' }) {
  const { isLoggedIn } = useAuth();
  const { trips, createTrip, deleteTrip, removePlaceFromTrip, movePlaceInTrip } = useTrips();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [newTripName, setNewTripName] = useState('');
  const [selectedTripId, setSelectedTripId] = useState(trips[0]?.id || null);
  const [selectedStopId, setSelectedStopId] = useState(null);

  // Hotel bookings (backend-persisted)
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!trips.length) {
      setSelectedTripId(null);
    } else if (!trips.some((t) => t.id === selectedTripId)) {
      setSelectedTripId(trips[0].id);
    }
  }, [trips, selectedTripId]);

  useEffect(() => {
    if (activeTab !== 'bookings' || !isLoggedIn) return;
    setLoadingBookings(true);
    bookingApi
      .list()
      .then((res) => setBookings(res.data || []))
      .catch(() => {
        setBookings([]);
        toast.error('Could not load hotel bookings.');
      })
      .finally(() => setLoadingBookings(false));
  }, [activeTab, isLoggedIn, toast]);

  const activeTrip = useMemo(
    () => trips.find((t) => t.id === selectedTripId) || null,
    [trips, selectedTripId]
  );

  const mapItems = useMemo(() => {
    if (!activeTrip) return [];
    return activeTrip.places
      .map((place) => {
        const coords = getAttractionCoords(place);
        if (!coords) return null;
        return { id: place._id, name: place.name, subtitle: place.cityName, lat: coords.lat, lng: coords.lng };
      })
      .filter(Boolean);
  }, [activeTrip]);

  const handleCreateTrip = (e) => {
    e.preventDefault();
    const trip = createTrip(newTripName);
    if (trip) {
      setSelectedTripId(trip.id);
      setNewTripName('');
      toast.success(`Created trip "${trip.name}".`);
    }
  };

  const handleCancelBooking = async (id) => {
    setCancellingId(id);
    try {
      await bookingApi.cancel(id);
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b)));
      setConfirmCancelId(null);
      toast.info('Booking cancelled.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-[1440px] px-4 py-10 text-left sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand pb-6 dark:border-night-border">
          <div>
            <h1 className="font-display text-3xl font-normal text-ink sm:text-4xl dark:text-night-text">
              My trips
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted dark:text-night-muted">
              Organize multi-stop itineraries and manage hotel reservations.
            </p>
          </div>

          <div className="flex rounded-[12px] border border-sand bg-white p-1 dark:border-night-border dark:bg-night-surface">
            <button
              type="button"
              onClick={() => setActiveTab('trips')}
              className={`inline-flex items-center gap-1.5 rounded-[9px] px-4 py-2 text-xs font-medium transition ${
                activeTab === 'trips'
                  ? 'bg-forest text-white'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted'
              }`}
            >
              <Route className="h-3.5 w-3.5" />
              Itineraries ({trips.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`inline-flex items-center gap-1.5 rounded-[9px] px-4 py-2 text-xs font-medium transition ${
                activeTab === 'bookings'
                  ? 'bg-forest text-white'
                  : 'text-ink-muted hover:text-ink dark:text-night-muted'
              }`}
            >
              <Hotel className="h-3.5 w-3.5" />
              Hotel bookings
            </button>
          </div>
        </div>

        {/* ITINERARIES TAB (Local Browser Storage, clearly stated) */}
        {activeTab === 'trips' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[380px_1fr]">
            <div className="space-y-5">
              <form
                onSubmit={handleCreateTrip}
                className="rounded-[20px] border border-sand bg-white p-5 dark:border-night-border dark:bg-night-surface"
              >
                <label htmlFor="new-trip-name" className="block text-xs font-semibold text-ink dark:text-night-text">
                  Create a new trip
                </label>
                <div className="mt-2.5 flex gap-2">
                  <input
                    id="new-trip-name"
                    type="text"
                    value={newTripName}
                    onChange={(e) => setNewTripName(e.target.value)}
                    placeholder="e.g. Kerala Backwaters"
                    className="editorial-input flex-1"
                  />
                  <button type="submit" className="btn-primary shrink-0 px-4">
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
                <p className="mt-2.5 text-[11px] text-ink-subtle dark:text-night-muted">
                  Itineraries are saved locally in this browser. Backend trip sync is not yet implemented.
                </p>
              </form>

              <div className="space-y-2.5">
                {trips.length === 0 ? (
                  <div className="rounded-[20px] border border-dashed border-sand bg-white/60 p-8 text-center dark:border-night-border dark:bg-night-surface">
                    <Compass className="mx-auto h-8 w-8 text-sage-muted" strokeWidth={1.6} />
                    <p className="mt-3 font-display text-lg text-ink dark:text-night-text">
                      No trips planned yet
                    </p>
                    <p className="mt-1 text-xs text-ink-muted dark:text-night-muted">
                      Create a trip above, then add places from Explore.
                    </p>
                    <Link to="/explore" className="btn-secondary mt-4 px-4 py-2 text-xs">
                      Browse places
                    </Link>
                  </div>
                ) : (
                  trips.map((trip) => {
                    const isSelected = trip.id === activeTrip?.id;
                    return (
                      <div
                        key={trip.id}
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setSelectedStopId(null);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTripId(trip.id);
                          }
                        }}
                        className={`flex cursor-pointer items-center justify-between rounded-[16px] border p-4 transition ${
                          isSelected
                            ? 'border-forest bg-forest-light dark:border-mustard dark:bg-night-elevated'
                            : 'border-sand bg-white hover:border-sand-strong dark:border-night-border dark:bg-night-surface'
                        }`}
                      >
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-medium text-ink dark:text-night-text">
                            {trip.name}
                          </h3>
                          <p className="text-xs text-ink-muted dark:text-night-muted tabular-nums">
                            {trip.places.length} {trip.places.length === 1 ? 'stop' : 'stops'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteTrip(trip.id);
                            toast.info(`Deleted "${trip.name}".`);
                          }}
                          aria-label={`Delete ${trip.name}`}
                          className="rounded-lg p-2 text-ink-muted hover:bg-white hover:text-clay-deep dark:hover:bg-night-surface"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Active Trip Detail + Synchronized Route Map */}
            <div className="space-y-6">
              {activeTrip ? (
                <>
                  <div className="overflow-hidden rounded-[22px] border border-sand bg-white shadow-soft dark:border-night-border dark:bg-night-surface">
                    <div className="border-b border-sand px-5 py-3.5 dark:border-night-border">
                      <h2 className="font-display text-xl font-medium text-ink dark:text-night-text">
                        {activeTrip.name} — Route map
                      </h2>
                    </div>
                    <div className="h-80 w-full">
                      <InteractiveMap
                        items={mapItems}
                        selectedId={selectedStopId}
                        onSelect={(item) => setSelectedStopId(item.id)}
                        showNumbers
                        drawRoute
                        className="h-full w-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {activeTrip.places.length === 0 ? (
                      <div className="rounded-[20px] border border-dashed border-sand bg-white/60 p-8 text-center dark:border-night-border dark:bg-night-surface">
                        <p className="text-sm text-ink-muted dark:text-night-muted">
                          No stops in this trip yet. Click <strong>+ Trip</strong> on any place card in Explore to add it.
                        </p>
                        <Link to="/explore" className="btn-primary mt-4 px-4 py-2 text-xs">
                          Explore places
                        </Link>
                      </div>
                    ) : (
                      activeTrip.places.map((place, index) => (
                        <div
                          key={place._id}
                          onClick={() => setSelectedStopId(place._id)}
                          className={`flex flex-wrap items-center gap-4 rounded-[18px] border bg-white p-3.5 transition dark:bg-night-surface ${
                            selectedStopId === place._id
                              ? 'border-forest ring-2 ring-forest/15 dark:border-mustard'
                              : 'border-sand dark:border-night-border'
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white tabular-nums">
                            {index + 1}
                          </span>
                          <img
                            src={place.imageUrl}
                            alt={place.name}
                            className="h-14 w-14 shrink-0 rounded-[12px] object-cover bg-sand-soft"
                          />
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`/places/${place._id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="truncate font-display text-base font-medium text-ink hover:text-forest hover:underline dark:text-night-text"
                            >
                              {place.name}
                            </Link>
                            <p className="flex items-center gap-1 text-xs text-ink-muted dark:text-night-muted">
                              <MapPin className="h-3 w-3 text-clay" />
                              {place.cityName}
                            </p>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={(e) => {
                                e.stopPropagation();
                                movePlaceInTrip(activeTrip.id, place._id, 'up');
                              }}
                              aria-label="Move stop up"
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-sand-soft disabled:opacity-30 dark:hover:bg-night-elevated"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={index === activeTrip.places.length - 1}
                              onClick={(e) => {
                                e.stopPropagation();
                                movePlaceInTrip(activeTrip.id, place._id, 'down');
                              }}
                              aria-label="Move stop down"
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-sand-soft disabled:opacity-30 dark:hover:bg-night-elevated"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removePlaceFromTrip(activeTrip.id, place._id);
                                toast.info(`Removed ${place.name}.`);
                              }}
                              aria-label={`Remove ${place.name} from trip`}
                              className="rounded-lg p-1.5 text-ink-muted hover:bg-clay-light hover:text-clay-deep dark:hover:bg-night-elevated"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center rounded-[22px] border border-dashed border-sand bg-white/60 p-10 text-center dark:border-night-border dark:bg-night-surface">
                  <div>
                    <Route className="mx-auto h-9 w-9 text-sage-muted" strokeWidth={1.6} />
                    <h2 className="mt-3 font-display text-2xl font-normal text-ink dark:text-night-text">
                      Build your itinerary
                    </h2>
                    <p className="mt-1.5 max-w-sm text-sm text-ink-muted dark:text-night-muted">
                      Create a trip on the left, add destinations from Explore, reorder stops, and see your route connected on the map.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HOTEL BOOKINGS TAB (Backend API) */}
        {activeTab === 'bookings' && (
          <div className="mt-8">
            {!isLoggedIn ? (
              <div className="mx-auto max-w-md rounded-[22px] border border-dashed border-sand bg-white p-10 text-center dark:border-night-border dark:bg-night-surface">
                <Hotel className="mx-auto h-9 w-9 text-forest dark:text-mustard" strokeWidth={1.6} />
                <h2 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                  Sign in to view bookings
                </h2>
                <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                  Access your hotel reservations and cancellation options.
                </p>
                <Link to="/login" className="btn-primary mt-6">
                  Sign in
                </Link>
              </div>
            ) : loadingBookings ? (
              <div className="grid gap-4 md:grid-cols-2">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((b) => {
                  const isCancelled = b.status === 'cancelled';
                  const isConfirming = confirmCancelId === b._id;

                  return (
                    <div
                      key={b._id}
                      className={`editorial-card flex flex-col items-start justify-between gap-4 p-5 md:flex-row md:items-center ${
                        isCancelled ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[14px] bg-sand-soft">
                          {b.hotel?.imageUrl ? (
                            <img src={b.hotel.imageUrl} alt={b.hotel.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-ink-muted">
                              <Hotel className="h-6 w-6" />
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl font-medium text-ink dark:text-night-text">
                              {b.hotel?.name || 'Hotel stay'}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                                isCancelled
                                  ? 'bg-clay-light text-clay-deep dark:bg-clay/20 dark:text-clay'
                                  : 'bg-forest-light text-forest dark:bg-forest/30 dark:text-sage'
                              }`}
                            >
                              {b.status || 'confirmed'}
                            </span>
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted tabular-nums dark:text-night-muted">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-clay" />
                              {b.hotel?.cityName || b.hotel?.city || 'India'}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(b.checkInDate).toLocaleDateString()} – {new Date(b.checkOutDate).toLocaleDateString()}
                            </span>
                            {b.guests && (
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3.5 w-3.5" />
                                {b.guests} {b.guests === 1 ? 'guest' : 'guests'}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end md:self-center">
                        <span className="font-display text-xl font-medium text-ink tabular-nums dark:text-night-text">
                          ₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}
                        </span>

                        {!isCancelled && (
                          isConfirming ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={cancellingId === b._id}
                                onClick={() => handleCancelBooking(b._id)}
                                className="rounded-[10px] bg-clay-deep px-3 py-1.5 text-xs font-medium text-white hover:bg-clay"
                              >
                                {cancellingId === b._id ? 'Cancelling…' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="btn-secondary px-3 py-1.5 text-xs"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(b._id)}
                              className="btn-secondary px-3 py-1.5 text-xs hover:border-clay/50 hover:text-clay-deep"
                            >
                              Cancel
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mx-auto max-w-md rounded-[22px] border border-dashed border-sand bg-white p-10 text-center dark:border-night-border dark:bg-night-surface">
                <Hotel className="mx-auto h-9 w-9 text-sage-muted" strokeWidth={1.6} />
                <h2 className="mt-4 font-display text-2xl font-normal text-ink dark:text-night-text">
                  No hotel bookings yet
                </h2>
                <p className="mt-2 text-sm text-ink-muted dark:text-night-muted">
                  Browse curated stays across India to plan your next trip.
                </p>
                <Link to="/hotels" className="btn-primary mt-6">
                  Browse hotels
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
