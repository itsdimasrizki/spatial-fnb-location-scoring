import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGeolocation } from '../useGeolocation';
import { DEFAULT_CENTER } from '../../utils/constants';

describe('useGeolocation (F2)', () => {
  const originalGeolocation = navigator.geolocation;

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    });
  });

  it('updates position and rounded accuracy when GPS succeeds', () => {
    const getCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: -7.78, longitude: 110.37, accuracy: 12.6 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    const { result } = renderHook(() => useGeolocation());
    act(() => {
      result.current.detectLocation();
    });

    expect(result.current.position).toEqual({ lat: -7.78, lng: 110.37 });
    expect(result.current.accuracy).toBe(13);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('falls back to DEFAULT_CENTER when permission is denied or geolocation is unsupported', () => {
    const getCurrentPosition = vi.fn((_, error) =>
      error({ message: 'User denied Geolocation' })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    const { result } = renderHook(() => useGeolocation());
    act(() => {
      result.current.detectLocation();
    });

    expect(result.current.position).toEqual({
      lat: DEFAULT_CENTER[0],
      lng: DEFAULT_CENTER[1],
    });
    expect(result.current.error).toBe('User denied Geolocation');
    expect(result.current.loading).toBe(false);

    Object.defineProperty(navigator, 'geolocation', {
      value: undefined,
      configurable: true,
    });
    act(() => {
      result.current.detectLocation();
    });
    expect(result.current.error).toBe('GPS tidak didukung browser ini');
    expect(result.current.position).toEqual({
      lat: DEFAULT_CENTER[0],
      lng: DEFAULT_CENTER[1],
    });
  });

  it('supports manual position override and resets isManual when GPS is refreshed', () => {
    const getCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: -7.78, longitude: 110.37, accuracy: 10 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    const { result } = renderHook(() => useGeolocation());
    act(() => {
      result.current.detectLocation();
    });
    expect(result.current.isManual).toBe(false);
    expect(result.current.accuracy).toBe(10);

    act(() => {
      result.current.setManualPosition(-7.81, 110.39);
    });
    expect(result.current.position).toEqual({ lat: -7.81, lng: 110.39 });
    expect(result.current.accuracy).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isManual).toBe(true);

    act(() => {
      result.current.detectLocation();
    });
    expect(result.current.position).toEqual({ lat: -7.78, lng: 110.37 });
    expect(result.current.accuracy).toBe(10);
    expect(result.current.isManual).toBe(false);
  });
});
