import { describe, it, expect } from 'vitest';
import { haversine } from '../haversine';
import { generateGrid, MAX_GRID_CELLS } from '../grid';
import { formatDistance, getScoreInfo } from '../formatters';

describe('haversine (F4)', () => {
  it('returns 0 for identical coordinates and accurate meter distance for known points', () => {
    expect(haversine(-7.7956, 110.3695, -7.7956, 110.3695)).toBe(0);
    const dist = haversine(-7.7956, 110.3695, -7.8046, 110.3695);
    expect(dist).toBeGreaterThan(990);
    expect(dist).toBeLessThan(1010);
  });
});

describe('generateGrid (F4 & BUG-09)', () => {
  it('generates 200m grid cells with center and bounds within bounding box', () => {
    const cells = generateGrid(
      { south: -7.8000, north: -7.7960, west: 110.3650, east: 110.3690 },
      200
    );
    expect(cells.length).toBeGreaterThan(0);
    expect(cells[0]).toHaveProperty('center');
    expect(cells[0]).toHaveProperty('bounds');
    expect(cells[0].center[0]).toBeGreaterThan(-7.8000);
  });

  it('returns empty array for degenerate bounds or non-positive cellSizeMeters', () => {
    expect(generateGrid({ south: -7.79, north: -7.80, west: 110.36, east: 110.37 }, 200)).toEqual([]);
    expect(generateGrid({ south: -7.80, north: -7.79, west: 110.37, east: 110.36 }, 200)).toEqual([]);
    expect(generateGrid({ south: -7.80, north: -7.79, west: 110.36, east: 110.37 }, 0)).toEqual([]);
  });

  it('caps total cells at MAX_GRID_CELLS on extreme zoom-out bounds to prevent UI freeze (BUG-09)', () => {
    const hugeBounds = { south: -8.5, north: -6.0, west: 106.0, east: 111.0 };
    const cells = generateGrid(hugeBounds, 200);
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.length).toBeLessThanOrEqual(MAX_GRID_CELLS);
  });
});

describe('formatters (F4)', () => {
  it('formats distances under 1000m in meters and >= 1000m in kilometers', () => {
    expect(formatDistance(149.6)).toBe('150 m');
    expect(formatDistance(1000)).toBe('1.0 km');
    expect(formatDistance(2450)).toBe('2.5 km');
  });

  it('classifies score thresholds into 4 exact categories', () => {
    expect(getScoreInfo(75)).toEqual({
      label: 'Sangat Potensial',
      color: '#2ecc71',
      emoji: '🟢',
      bg: 'bg-green-100 text-green-800',
    });
    expect(getScoreInfo(50).label).toBe('Potensial');
    expect(getScoreInfo(25).label).toBe('Cukup');
    expect(getScoreInfo(24.9).label).toBe('Kurang Potensial');
  });
});
