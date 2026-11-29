import { useCallback } from 'react';
import { haversine } from '../utils/haversine';
import { generateGrid } from '../utils/grid';
import { getScoreInfo } from '../utils/formatters';

export function scoreSingleCell(cell, kompetitorData = [], visitData = [], radius = 400) {
  const [cLat, cLng] = cell.center;

  let nKompetitor = 0;
  for (const k of kompetitorData) {
    if (haversine(cLat, cLng, k.latitude, k.longitude) <= radius) nKompetitor++;
  }

  let nVisits = 0;
  for (const v of visitData) {
    if (haversine(cLat, cLng, v.lat, v.lng) <= radius) nVisits++;
  }

  const demandScore = Math.min(nVisits / 50, 1.0);
  const competitionScore = Math.max(1.0 - nKompetitor / 10, 0.0);
  const finalScore = (0.6 * demandScore + 0.4 * competitionScore) * 100;
  const rounded = Math.round(finalScore * 10) / 10;

  return {
    center: cell.center,
    bounds: cell.bounds,
    score: rounded,
    nKompetitor,
    nVisits,
    demandScore: Math.round(demandScore * 100) / 100,
    competitionScore: Math.round(competitionScore * 100) / 100,
    ...getScoreInfo(rounded),
  };
}

export function useScoring() {
  const calculateZones = useCallback((mapBounds, kompetitorData = [], visitData = []) => {
    if (!mapBounds) return [];

    const bounds =
      typeof mapBounds.getSouth === 'function'
        ? {
            south: mapBounds.getSouth(),
            north: mapBounds.getNorth(),
            west: mapBounds.getWest(),
            east: mapBounds.getEast(),
          }
        : mapBounds;

    const grid = generateGrid(bounds, 200);

    return grid
      .map((cell) => scoreSingleCell(cell, kompetitorData, visitData))
      .filter((z) => z.nKompetitor > 0 || z.nVisits > 0)
      .sort((a, b) => b.score - a.score);
  }, []);

  return { calculateZones };
}
