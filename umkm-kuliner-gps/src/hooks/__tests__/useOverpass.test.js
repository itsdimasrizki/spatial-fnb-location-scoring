import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOverpass } from '../useOverpass';

describe('useOverpass (F3)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches Overpass POIs, supports way/relation center coords, filters invalid coords, deduplicates within 0.0001 deg, and sorts by distance', async () => {
    const mockElements = [
      {
        id: 1,
        type: 'way',
        center: { lat: -7.8000, lon: 110.3695 },
        tags: { name: 'Resto Jauh', amenity: 'restaurant', cuisine: 'javanese' },
      },
      {
        id: 2,
        type: 'node',
        lat: -7.7960,
        lon: 110.3695,
        tags: { name: 'Warung Dekat', amenity: 'fast_food' },
      },
      {
        id: 3,
        type: 'node',
        lat: -7.79605,
        lon: 110.36952,
        tags: { name: 'Duplikat Warung Dekat', amenity: 'fast_food' },
      },
      {
        id: 4,
        type: 'node',
        tags: { name: 'Tanpa Koordinat' },
      },
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ elements: mockElements }),
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'all');
    });

    expect(returned).toHaveLength(2);
    expect(returned[0].nama).toBe('Warung Dekat');
    expect(returned[1].nama).toBe('Resto Jauh');
    expect(returned[0].jarak).toBeLessThan(returned[1].jarak);
    expect(result.current.data).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it('handles non-OK HTTP responses gracefully by setting error and returning empty array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 504,
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'cafe');
    });

    expect(returned).toEqual([]);
    expect(result.current.error).toContain('HTTP 504');
    expect(result.current.loading).toBe(false);
  });
});
