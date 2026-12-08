export const DEFAULT_CENTER = [-7.7956, 110.3695]; // Yogyakarta
export const DEFAULT_ZOOM = 14;

export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

export const RADIUS_OPTIONS = [
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '3 km', value: 3000 },
  { label: '5 km', value: 5000 },
];

export const KATEGORI_OPTIONS = [
  { label: 'Semua Kuliner', value: 'all' },
  { label: 'Restoran', value: 'restaurant' },
  { label: 'Fast Food', value: 'fast_food' },
  { label: 'Kafe', value: 'cafe' },
  { label: 'Food Court', value: 'food_court' },
];

export const VISITS_STORAGE_KEY = 'umkm_user_visits';

export const COMPETITOR_HEAT_GRADIENT = {
  0.2: '#313695',
  0.4: '#4575b4',
  0.5: '#74add1',
  0.6: '#fee08b',
  0.8: '#f46d43',
  1.0: '#a50026',
};

export const DEMAND_HEAT_GRADIENT = {
  0.2: '#440154',
  0.4: '#31688e',
  0.6: '#35b779',
  0.8: '#fde725',
  1.0: '#ffffff',
};
