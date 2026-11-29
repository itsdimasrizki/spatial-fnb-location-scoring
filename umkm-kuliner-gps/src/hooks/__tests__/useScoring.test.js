import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { scoreSingleCell, useScoring } from '../useScoring';

describe('useScoring & scoreSingleCell (F7)', () => {
  it('computes exact demandScore, competitionScore, and finalScore (60/40 weighting)', () => {
    const cell = {
      center: [-7.7956, 110.3695],
      bounds: [
        [-7.7965, 110.3685],
        [-7.7947, 110.3705],
      ],
    };
    const competitors = [
      { latitude: -7.7956, longitude: 110.3695 },
      { latitude: -7.7957, longitude: 110.3696 },
    ]; // nKompetitor = 2 -> competitionScore = 0.8
    const visits = Array.from({ length: 25 }, () => ({
      lat: -7.7956,
      lng: 110.3695,
    })); // nVisits = 25 -> demandScore = 0.5

    // finalScore = (0.6 * 0.5 + 0.4 * 0.8) * 100 = (0.3 + 0.32) * 100 = 62.0
    const scored = scoreSingleCell(cell, competitors, visits, 400);
    expect(scored.nKompetitor).toBe(2);
    expect(scored.nVisits).toBe(25);
    expect(scored.demandScore).toBe(0.5);
    expect(scored.competitionScore).toBe(0.8);
    expect(scored.score).toBe(62);
    expect(scored.label).toBe('Potensial');
  });

  it('filters out empty cells (0 competitors and 0 visits) and sorts zones descending by score', () => {
    const mockMapBounds = {
      getSouth: () => -7.8000,
      getNorth: () => -7.7940,
      getWest: () => 110.3650,
      getEast: () => 110.3720,
    };
    const competitors = [{ latitude: -7.7995, longitude: 110.3655 }];
    const visits = Array.from({ length: 50 }, () => ({
      lat: -7.7945,
      lng: 110.3715,
    }));

    const { result } = renderHook(() => useScoring());
    const zones = result.current.calculateZones(mockMapBounds, competitors, visits);

    expect(zones.length).toBeGreaterThan(0);
    expect(zones.every((z) => z.nKompetitor > 0 || z.nVisits > 0)).toBe(true);
    for (let i = 1; i < zones.length; i++) {
      expect(zones[i - 1].score).toBeGreaterThanOrEqual(zones[i].score);
    }
  });
});
