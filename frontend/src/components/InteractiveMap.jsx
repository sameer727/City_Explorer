import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed } from 'lucide-react';

const INDIA_CENTER = [22.9734, 78.6569];
const INDIA_BOUNDS = [[6.5, 68.0], [36.5, 97.5]];
const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
const TILE_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI';

function createPinIcon(isSelected, indexLabel, variant = 'forest') {
  const classes = [
    'ce-pin',
    variant === 'clay' ? 'ce-pin--clay' : '',
    isSelected ? 'ce-pin--selected' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const inner = indexLabel !== undefined && indexLabel !== null
    ? `<span>${indexLabel}</span>`
    : `<span class="ce-pin-dot"></span>`;

  return L.divIcon({
    className: 'ce-map-marker',
    html: `<div class="${classes}">${inner}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
}

export default function InteractiveMap({
  items = [],
  selectedId = null,
  onSelect,
  userLocation = null,
  showNumbers = false,
  drawRoute = false,
  markerVariant = 'forest',
  className = 'h-full w-full',
  singleZoom = 12
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const lastFitKeyRef = useRef('');
  const itemsRef = useRef(items);
  const selectedIdRef = useRef(selectedId);
  const singleZoomRef = useRef(singleZoom);
  const wasHiddenRef = useRef(true);

  itemsRef.current = items;
  selectedIdRef.current = selectedId;
  singleZoomRef.current = singleZoom;

  const getPadding = () => {
    const isNarrow = containerRef.current && containerRef.current.clientWidth < 640;
    return isNarrow ? [28, 28] : [48, 48];
  };

  const fitToVisible = (map, list, targetId, zoomForSingle) => {
    const valid = list.filter((i) => typeof i.lat === 'number' && typeof i.lng === 'number');
    if (valid.length === 0) return;
    if (targetId) {
      const target = valid.find((i) => i.id === targetId);
      if (target) {
        map.setView([target.lat, target.lng], Math.max(map.getZoom(), valid.length === 1 ? zoomForSingle : 7), {
          animate: false
        });
        return;
      }
    }
    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], zoomForSingle, { animate: false });
    } else {
      const bounds = L.latLngBounds(valid.map((i) => [i.lat, i.lng]));
      map.fitBounds(bounds, { padding: getPadding(), maxZoom: 12 });
    }
  };

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: INDIA_CENTER,
      zoom: 5,
      minZoom: 1,
      maxBounds: [[-85, -200], [85, 200]],
      maxBoundsViscosity: 1.0,
      zoomControl: false,
      scrollWheelZoom: true
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 18
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      const isVisible = rect && rect.width > 0 && rect.height > 0;
      map.invalidateSize();
      if (isVisible && wasHiddenRef.current) {
        wasHiddenRef.current = false;
        fitToVisible(map, itemsRef.current, selectedIdRef.current, singleZoomRef.current);
      } else if (!isVisible) {
        wasHiddenRef.current = true;
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, []);

  // Update markers & route polyline when items or selection change
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    const validItems = items.filter(
      (item) => typeof item.lat === 'number' && typeof item.lng === 'number'
    );

    const routePoints = [];

    validItems.forEach((item, idx) => {
      const isSelected = selectedId !== null && item.id === selectedId;
      const icon = createPinIcon(isSelected, showNumbers ? idx + 1 : null, markerVariant);
      const marker = L.marker([item.lat, item.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 0,
        title: item.name
      });

      marker.on('click', () => {
        onSelect?.(item);
      });

      if (item.name) {
        marker.bindTooltip(item.name, {
          direction: 'top',
          offset: [0, -14],
          opacity: 0.96
        });
      }

      marker.addTo(layer);
      routePoints.push([item.lat, item.lng]);
    });

    if (drawRoute && routePoints.length >= 2) {
      routeLineRef.current = L.polyline(routePoints, {
        color: '#334C3B',
        weight: 2.5,
        opacity: 0.7,
        dashArray: '6 8'
      }).addTo(map);
    }

    // Fit bounds when the visible dataset changes (not merely selection)
    const fitKey = validItems.map((i) => i.id).join('|');
    if (validItems.length > 0 && fitKey !== lastFitKeyRef.current) {
      lastFitKeyRef.current = fitKey;
      if (validItems.length === 1) {
        map.setView([validItems[0].lat, validItems[0].lng], singleZoom, { animate: false });
      } else {
        const bounds = L.latLngBounds(validItems.map((i) => [i.lat, i.lng]));
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
      }
    }
  }, [items, selectedId, showNumbers, drawRoute, markerVariant, onSelect, singleZoom]);

  // Smoothly fly to selected marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const target = items.find((i) => i.id === selectedId);
    if (!target || typeof target.lat !== 'number' || typeof target.lng !== 'number') return;

    const currentZoom = map.getZoom();
    map.flyTo([target.lat, target.lng], Math.max(currentZoom, items.length === 1 ? singleZoom : 7), {
      duration: 0.55
    });
  }, [selectedId, items, singleZoom]);

  // User location dot
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation?.latitude && userLocation?.longitude) {
      userMarkerRef.current = L.marker([userLocation.latitude, userLocation.longitude], {
        icon: L.divIcon({
          className: 'ce-map-marker',
          html: '<div class="ce-user-dot" aria-label="Your current location"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        }),
        zIndexOffset: 900
      })
        .bindTooltip('You are here', { direction: 'top', offset: [0, -10] })
        .addTo(map);
    }
  }, [userLocation]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    const valid = items.filter((i) => typeof i.lat === 'number' && typeof i.lng === 'number');
    if (valid.length === 1) {
      map.flyTo([valid[0].lat, valid[0].lng], singleZoom, { duration: 0.45 });
    } else if (valid.length > 1) {
      const bounds = L.latLngBounds(valid.map((i) => [i.lat, i.lng]));
      map.fitBounds(bounds, { padding: getPadding(), maxZoom: 12 });
    } else {
      map.flyTo(INDIA_CENTER, 5, { duration: 0.45 });
    }
  };

  const handleFocusIndia = () => {
    const map = mapRef.current;
    if (!map) return;
    map.fitBounds(INDIA_BOUNDS, { padding: getPadding(), maxZoom: 6 });
  };

  return (
    <div className={`relative overflow-hidden bg-sand-soft dark:bg-night-elevated ${className}`}>
      <div ref={containerRef} className="h-full w-full" aria-label="Interactive destination map" />
      {items.length > 5 && (
        <div
          className="absolute left-3 top-3 z-[400] flex items-center gap-1 rounded-[12px] border border-sand bg-white/95 p-1 shadow-soft backdrop-blur-sm dark:border-night-border dark:bg-night-surface/95"
          role="group"
          aria-label="Map region shortcuts"
        >
          <button
            type="button"
            onClick={handleFocusIndia}
            className="rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-sand-soft dark:text-night-text dark:hover:bg-night-elevated"
          >
            India
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            className="rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-ink transition hover:bg-sand-soft dark:text-night-text dark:hover:bg-night-elevated"
          >
            All ({items.length})
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={handleRecenter}
        title="Fit all visible markers"
        aria-label="Recenter map to fit visible places"
        className="absolute right-3 top-3 z-[400] flex h-9 w-9 items-center justify-center rounded-[11px] border border-sand bg-white text-ink shadow-soft transition hover:bg-sand-soft dark:border-night-border dark:bg-night-surface dark:text-night-text"
      >
        <LocateFixed className="h-4 w-4" />
      </button>
    </div>
  );
}
