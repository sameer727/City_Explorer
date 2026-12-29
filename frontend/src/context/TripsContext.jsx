import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const TripsContext = createContext(null);
const STORAGE_KEY = 'cityexplorer_trips_v1';

function loadInitialTrips() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TripsProvider({ children }) {
  const [trips, setTrips] = useState(loadInitialTrips);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage quota errors
    }
  }, [trips]);

  const createTrip = useCallback((name) => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return null;
    const trip = {
      id: `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      createdAt: new Date().toISOString(),
      places: []
    };
    setTrips((prev) => [trip, ...prev]);
    return trip;
  }, []);

  const deleteTrip = useCallback((tripId) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
  }, []);

  const addPlaceToTrip = useCallback((tripId, place) => {
    if (!place?._id) return { ok: false, reason: 'invalid' };
    let status = 'added';
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        if (trip.places.some((p) => p._id === place._id)) {
          status = 'exists';
          return trip;
        }
        return {
          ...trip,
          places: [
            ...trip.places,
            {
              _id: place._id,
              name: place.name,
              cityName: place.cityName,
              category: place.category,
              rating: place.rating,
              imageUrl: place.imageUrl,
              description: place.description
            }
          ]
        };
      })
    );
    return { ok: true, status };
  }, []);

  const removePlaceFromTrip = useCallback((tripId, placeId) => {
    setTrips((prev) =>
      prev.map((trip) =>
        trip.id === tripId
          ? { ...trip, places: trip.places.filter((p) => p._id !== placeId) }
          : trip
      )
    );
  }, []);

  const movePlaceInTrip = useCallback((tripId, placeId, direction) => {
    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const idx = trip.places.findIndex((p) => p._id === placeId);
        if (idx === -1) return trip;
        const nextIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (nextIdx < 0 || nextIdx >= trip.places.length) return trip;
        const reordered = [...trip.places];
        const [moved] = reordered.splice(idx, 1);
        reordered.splice(nextIdx, 0, moved);
        return { ...trip, places: reordered };
      })
    );
  }, []);

  return (
    <TripsContext.Provider
      value={{ trips, createTrip, deleteTrip, addPlaceToTrip, removePlaceFromTrip, movePlaceInTrip }}
    >
      {children}
    </TripsContext.Provider>
  );
}

export function useTrips() {
  const ctx = useContext(TripsContext);
  if (!ctx) throw new Error('useTrips must be used inside <TripsProvider>');
  return ctx;
}
