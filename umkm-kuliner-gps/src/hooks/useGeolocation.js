import { useState, useCallback } from 'react';
import { DEFAULT_CENTER } from '../utils/constants';

export function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('GPS tidak didukung browser ini');
      setPosition({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        setPosition({ lat: latitude, lng: longitude });
        setAccuracy(Math.round(acc));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setPosition({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return { position, accuracy, loading, error, detectLocation };
}
