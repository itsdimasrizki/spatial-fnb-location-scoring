import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  OVERPASS_ENDPOINTS,
  RADIUS_OPTIONS,
  KATEGORI_OPTIONS,
  VISITS_STORAGE_KEY,
  COMPETITOR_HEAT_GRADIENT,
  DEMAND_HEAT_GRADIENT,
} from '../constants';

describe('constants (F1)', () => {
  it('exports exact default map coordinates, overpass endpoints, options, storage key, and heat gradients', () => {
    expect(DEFAULT_CENTER).toEqual([-7.7956, 110.3695]);
    expect(DEFAULT_ZOOM).toBe(14);
    expect(OVERPASS_ENDPOINTS.length).toBeGreaterThanOrEqual(4);
    expect(OVERPASS_ENDPOINTS[0]).toBe('https://overpass-api.de/api/interpreter');
    expect(RADIUS_OPTIONS.map((r) => r.value)).toEqual([500, 1000, 2000, 3000, 5000]);
    expect(KATEGORI_OPTIONS.map((k) => k.value)).toEqual([
      'all',
      'restaurant',
      'fast_food',
      'cafe',
      'food_court',
    ]);
    expect(VISITS_STORAGE_KEY).toBe('umkm_user_visits');
    expect(COMPETITOR_HEAT_GRADIENT[1.0]).toBe('#a50026');
    expect(DEMAND_HEAT_GRADIENT[1.0]).toBe('#ffffff');
  });
});
