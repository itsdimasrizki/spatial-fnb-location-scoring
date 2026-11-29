import { useState, useCallback } from 'react';
import { haversine } from '../utils/haversine';

export function useOverpass() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKuliner = useCallback(async (lat, lng, radius = 3000, kategori = 'all') => {
    setLoading(true);
    setError(null);

    const amenityFilter =
      kategori === 'all'
        ? '"amenity"~"restaurant|fast_food|cafe|food_court"'
        : `"amenity"="${kategori}"`;

    const query = `
      [out:json][timeout:25];
      (
        nwr[${amenityFilter}](around:${radius},${lat},${lng});
        nwr["shop"~"bakery|confectionery"](around:${radius},${lat},${lng});
      );
      out center;
    `;

    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil data`);

      const json = await res.json();
      const elements = Array.isArray(json?.elements) ? json.elements : [];

      const parsed = elements
        .map((el) => ({
          id: el.id,
          type: el.type,
          nama: el.tags?.name || 'Tanpa Nama',
          kategori: el.tags?.amenity || el.tags?.shop || 'unknown',
          cuisine: el.tags?.cuisine || '-',
          latitude: el.lat ?? el.center?.lat,
          longitude: el.lon ?? el.center?.lon,
          alamat: el.tags?.['addr:street'] || '-',
          jamBuka: el.tags?.opening_hours || '-',
          phone: el.tags?.phone || '-',
        }))
        .filter((item) => item.latitude != null && item.longitude != null)
        .map((item) => ({
          ...item,
          jarak: haversine(lat, lng, item.latitude, item.longitude),
        }))
        .sort((a, b) => a.jarak - b.jarak)
        .filter(
          (item, idx, arr) =>
            idx ===
            arr.findIndex(
              (t) =>
                Math.abs(t.latitude - item.latitude) < 0.0001 &&
                Math.abs(t.longitude - item.longitude) < 0.0001
            )
        );

      setData(parsed);
      setLoading(false);
      return parsed;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return [];
    }
  }, []);

  return { data, loading, error, fetchKuliner };
}
