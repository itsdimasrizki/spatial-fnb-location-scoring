import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useVisitStore } from '../useVisitStore';
import { VISITS_STORAGE_KEY } from '../../utils/constants';

describe('useVisitStore (F5)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records visits, persists to localStorage, generates 500 simulated points, and clears visits', () => {
    const { result } = renderHook(() => useVisitStore());
    expect(result.current.visits).toEqual([]);

    act(() => {
      result.current.recordVisit(-7.7956, 110.3695, 'gps_detect');
    });
    expect(result.current.visits).toHaveLength(1);
    expect(result.current.visits[0]).toMatchObject({
      lat: -7.7956,
      lng: 110.3695,
      action: 'gps_detect',
    });
    expect(JSON.parse(localStorage.getItem(VISITS_STORAGE_KEY))).toHaveLength(1);

    act(() => {
      result.current.loadSimulatedData(-7.7956, 110.3695, 500);
    });
    expect(result.current.visits).toHaveLength(500);

    act(() => {
      result.current.clearVisits();
    });
    expect(result.current.visits).toEqual([]);
    expect(localStorage.getItem(VISITS_STORAGE_KEY)).toBeNull();
  });

  it('recovers safely to empty array when localStorage contains corrupted JSON or non-array data', () => {
    localStorage.setItem(VISITS_STORAGE_KEY, '{corrupted_json');
    const { result: r1 } = renderHook(() => useVisitStore());
    expect(r1.current.visits).toEqual([]);

    localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify({ not: 'an array' }));
    const { result: r2 } = renderHook(() => useVisitStore());
    expect(r2.current.visits).toEqual([]);
  });
});
