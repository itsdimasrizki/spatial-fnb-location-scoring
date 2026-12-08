import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOverpass, clearOverpassCache, buildOverpassQuery } from '../useOverpass';

describe('useOverpass (F3 & BUG-01/02/03)', () => {
  beforeEach(() => {
    clearOverpassCache();
  });

  afterEach(() => {
    clearOverpassCache();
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

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ elements: mockElements }),
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'all');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][1].headers['Content-Type']).toContain(
      'application/x-www-form-urlencoded'
    );
    expect(returned).toHaveLength(2);
    expect(returned[0].nama).toBe('Warung Dekat');
    expect(returned[1].nama).toBe('Resto Jauh');
    expect(returned[0].jarak).toBeLessThan(returned[1].jarak);
    expect(result.current.data).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it('handles non-OK HTTP responses gracefully by setting error and returning empty array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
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

  it('fails over to backup mirror when primary endpoint throws Failed to fetch or HTTP 502 (BUG-01)', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          elements: [
            {
              id: 10,
              type: 'node',
              lat: -7.7958,
              lon: 110.3696,
              tags: { name: 'Kopi Mirror', amenity: 'cafe' },
            },
          ],
        }),
      });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'cafe');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(returned).toHaveLength(1);
    expect(returned[0].nama).toBe('Kopi Mirror');
    expect(result.current.error).toBeNull();
  });

  it('excludes bakery/confectionery shop query when specific category is selected (BUG-02)', () => {
    const allQuery = buildOverpassQuery(-7.7956, 110.3695, 1000, 'all');
    expect(allQuery).toContain('bakery|confectionery');

    const cafeQuery = buildOverpassQuery(-7.7956, 110.3695, 1000, 'cafe');
    expect(cafeQuery).toContain('"amenity"="cafe"');
    expect(cafeQuery).not.toContain('bakery|confectionery');
  });

  it('caches and deduplicates identical queries unless forceRefresh is true (BUG-03)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        elements: [
          {
            id: 99,
            type: 'node',
            lat: -7.7957,
            lon: 110.3695,
            tags: { name: 'Soto Cache', amenity: 'restaurant' },
          },
        ],
      }),
    });

    const { result } = renderHook(() => useOverpass());

    await act(async () => {
      await Promise.all([
        result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'restaurant'),
        result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'restaurant'),
      ]);
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'restaurant');
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'restaurant', {
        forceRefresh: true,
      });
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('builds fast bounding-box Overpass queries and fails over when a mirror returns a runtime timeout remark', async () => {
    const query = buildOverpassQuery(-7.7956, 110.3695, 3000, 'all');
    expect(query).toContain('[timeout:15]');
    expect(query).not.toContain('around:');

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          elements: [],
          remark: 'runtime error: Query timed out in "recurse" after 15 seconds.',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          elements: [
            {
              id: 77,
              type: 'node',
              lat: -7.7958,
              lon: 110.3696,
              tags: { name: 'Bakmi Backup', amenity: 'restaurant' },
            },
          ],
        }),
      });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 3000, 'all');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(returned).toHaveLength(1);
    expect(returned[0].nama).toBe('Bakmi Backup');
    expect(result.current.error).toBeNull();
  });

  it('fails over when a mirror returns HTTP 200 XML/HTML or JSON error payload', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        text: async () => '<?xml version="1.0" encoding="UTF-8"?><html><body>Error</body></html>',
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ error: 'Rate limit exceeded' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({
            elements: [
              {
                id: 88,
                type: 'node',
                lat: -7.7959,
                lon: 110.3697,
                tags: { name: 'Angkringan Mirror', amenity: 'restaurant' },
              },
            ],
          }),
      });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'all');
    });

    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(returned).toHaveLength(1);
    expect(returned[0].nama).toBe('Angkringan Mirror');
    expect(result.current.error).toBeNull();
  });

  it('shows a user-friendly error message instead of raw SyntaxError when all mirrors return XML', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      text: async () => '<?xml version="1.0" encoding="UTF-8"?><html><body>OSM3S Error</body></html>',
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'all');
    });

    expect(returned).toEqual([]);
    expect(result.current.error).toMatch(/XML\/HTML tidak valid/i);
    expect(result.current.error).not.toMatch(/Unexpected token/i);
  });
});
