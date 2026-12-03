import { useEffect, useState } from 'react';
import { MAP_CONFIG } from '../config/constants';
import { GeoLocation } from '../domain/GeoLocation';

/**
 * Resolves the user's current geolocation once on mount with fallback center and unmount guard.
 */
export function useGeolocation(defaultCenter = MAP_CONFIG.DEFAULT_CENTER) {
  const [center, setCenter] = useState(() => GeoLocation.fromRaw(defaultCenter));
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    let isMounted = true;

    if (!navigator?.geolocation) {
      setIsLoading(false);
      return undefined;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMounted) {
          return;
        }
        setCenter(new GeoLocation(position.coords.latitude, position.coords.longitude));
        setIsLoading(false);
      },
      (error) => {
        if (!isMounted) {
          return;
        }
        setErrorMessage(error?.message || '현재 위치를 가져올 수 없습니다.');
        setIsLoading(false);
      }
    );

    return () => {
      isMounted = false;
    };
  }, []);

  return { center, isLoading, errorMessage };
}
