import { useState, useCallback } from 'react';
import { VISITS_STORAGE_KEY } from '../utils/constants';

export function useVisitStore() {
  const [visits, setVisits] = useState(() => {
    try {
      const stored = localStorage.getItem(VISITS_STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const recordVisit = useCallback((lat, lng, action) => {
    setVisits((prev) => {
      const updated = [
        ...prev,
        { lat, lng, action, timestamp: new Date().toISOString() },
      ];
      localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearVisits = useCallback(() => {
    localStorage.removeItem(VISITS_STORAGE_KEY);
    setVisits([]);
  }, []);

  const loadSimulatedData = useCallback((centerLat, centerLng, count = 500) => {
    const clusters = [
      { lat: centerLat + 0.005, lng: centerLng + 0.003, weight: 0.4 },
      { lat: centerLat - 0.008, lng: centerLng - 0.005, weight: 0.3 },
      { lat: centerLat + 0.002, lng: centerLng - 0.010, weight: 0.2 },
      { lat: centerLat - 0.003, lng: centerLng + 0.008, weight: 0.1 },
    ];

    const simulated = [];
    const actions = ['search', 'click_marker', 'click_route'];

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let cluster = clusters[0];
      let cumulative = 0;
      for (const c of clusters) {
        cumulative += c.weight;
        if (rand <= cumulative) {
          cluster = c;
          break;
        }
      }

      simulated.push({
        lat: cluster.lat + (Math.random() - 0.5) * 0.008,
        lng: cluster.lng + (Math.random() - 0.5) * 0.008,
        action: actions[Math.floor(Math.random() * 3)],
        timestamp: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
      });
    }

    localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(simulated));
    setVisits(simulated);
  }, []);

  return { visits, recordVisit, clearVisits, loadSimulatedData };
}
