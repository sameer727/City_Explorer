// Verified real-world geographic coordinates (latitude, longitude) for CityExplorer's catalog.

export const CITY_COORDINATES = {
  mumbai: [18.922, 72.8347],
  delhi: [28.6139, 77.209],
  kolkata: [22.5726, 88.3639],
  chennai: [13.0827, 80.2707],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  hyderabad: [17.3616, 78.4747],
  jaipur: [26.9124, 75.7873],
  agra: [27.1751, 78.0421],
  udaipur: [24.5854, 73.7125],
  visakhapatnam: [17.6868, 83.2185],
  varanasi: [25.3176, 82.9739],
  goa: [15.4909, 73.8278],
  amritsar: [31.62, 74.8765],
  shimla: [31.1048, 77.1734],
  kochi: [9.9312, 76.2673],
  'leh ladakh': [34.1526, 77.5771],
  mysuru: [12.2958, 76.6394],
  hampi: [15.335, 76.46],
  rishikesh: [30.0869, 78.2676],
  jaisalmer: [26.9157, 70.9083],
  munnar: [10.0889, 77.0595],
  alleppey: [9.4981, 76.3388],
  manali: [32.2396, 77.1887],
  darjeeling: [27.041, 88.2663],
  shillong: [25.5788, 91.8933],
  puducherry: [11.9416, 79.8083],
  madurai: [9.9252, 78.1198],
  paris: [48.8566, 2.3522],
  tokyo: [35.6762, 139.6503],
  rome: [41.9028, 12.4964],
  london: [51.5072, -0.1276],
  dubai: [25.2048, 55.2708]
};

export const ATTRACTION_COORDINATES = {
  'gateway of india': [18.922, 72.8347],
  'marine drive': [18.943, 72.8235],
  'red fort': [28.6562, 77.241],
  'qutub minar': [28.5245, 77.1855],
  'taj mahal': [27.1751, 78.0421],
  'hawa mahal': [26.9239, 75.8267],
  'amber palace': [26.9855, 75.8513],
  'city palace udaipur': [24.5764, 73.6835],
  'golden temple': [31.62, 74.8765],
  'victoria memorial': [22.5448, 88.3426],
  'dashashwamedh ghat': [25.3068, 83.0104],
  'marina beach': [13.05, 80.2824],
  'baga beach': [15.5553, 73.7517],
  'araku valley': [18.3273, 82.8775],
  charminar: [17.3616, 78.4747],
  'lalbagh botanical garden': [12.9507, 77.5848],
  'eiffel tower': [48.8584, 2.2945],
  'louvre museum': [48.8606, 2.3376],
  'mount fuji': [35.3606, 138.7274],
  'senso-ji temple': [35.7148, 139.7967],
  colosseum: [41.8902, 12.4922],
  'big ben & parliament': [51.5007, -0.1246],
  'burj khalifa': [25.1972, 55.2744],
  'the ridge & mall road': [31.1046, 77.175],
  'christ church shimla': [31.1041, 77.1763],
  'fort kochi & backwaters': [9.9658, 76.2421],
  'pangong tso lake': [33.7595, 78.6674],
  'shanti stupa & leh valley': [34.1734, 77.5752],
  'mysore palace': [12.3052, 76.6552],
  'virupaksha temple & ruins': [15.335, 76.46],
  'lakshman jhula & ganga valley': [30.126, 78.3296],
  'triveni ghat riverside': [30.1033, 78.2948],
  'jaisalmer golden fort': [26.9124, 70.9126],
  'munnar tea gardens': [10.0889, 77.0595],
  'yellappetty misty hills': [10.1251, 77.2044],
  'alleppey backwaters': [9.4981, 76.3388],
  'beas riverside & old manali': [32.255, 77.181],
  'solang valley snow peaks': [32.3166, 77.1571],
  'darjeeling himalayan toy train': [27.0398, 88.2636],
  'laitlum canyons': [25.4488, 91.9089],
  'white town french quarter': [11.9338, 79.8342],
  'promenade & rock beach': [11.9317, 79.8357],
  'meenakshi amman temple': [9.9195, 78.1193]
};

export function getCityCoords(cityName = '') {
  const key = String(cityName).toLowerCase().trim();
  const pair = CITY_COORDINATES[key];
  return pair ? { lat: pair[0], lng: pair[1] } : null;
}

export function getAttractionCoords(attraction) {
  if (!attraction) return null;
  if (typeof attraction.latitude === 'number' && typeof attraction.longitude === 'number') {
    return { lat: attraction.latitude, lng: attraction.longitude };
  }
  const nameKey = String(attraction.name || '').toLowerCase().trim();
  if (ATTRACTION_COORDINATES[nameKey]) {
    const [lat, lng] = ATTRACTION_COORDINATES[nameKey];
    return { lat, lng };
  }
  return getCityCoords(attraction.cityName);
}
