import { useState, useCallback } from 'react';
import { DEFAULT_CENTER } from '../utils/constants';

export function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isManual, setIsManual] = useState(false);

  const updatePosition = useCallback((lat, lng) => {
    setPosition((prev) =>
      prev && prev.lat === lat && prev.lng === lng ? prev : { lat, lng }
    );
  }, []);

  const setManualPosition = useCallback(
    (lat, lng) => {
      updatePosition(lat, lng);
      setAccuracy(null);
      setError(null);
      setIsManual(true);
    },
    [updatePosition]
  );

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('GPS tidak didukung browser ini');
      updatePosition(DEFAULT_CENTER[0], DEFAULT_CENTER[1]);
      setAccuracy(null);
      setIsManual(false);
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        updatePosition(latitude, longitude);
        setAccuracy(Math.round(acc));
        setIsManual(false);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        updatePosition(DEFAULT_CENTER[0], DEFAULT_CENTER[1]);
        setAccuracy(null);
        setIsManual(false);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [updatePosition]);

  return {
    position,
    accuracy,
    loading,
    error,
    isManual,
    detectLocation,
    setManualPosition,
  };
}
