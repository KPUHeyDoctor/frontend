import { useCallback, useEffect, useRef, useState } from 'react';
import { MAP_CONFIG } from '../config/constants';
import { GeoLocation } from '../domain/GeoLocation';

const HIGH_ACCURACY_OPTIONS = Object.freeze({
  enableHighAccuracy: true,
  timeout: 4000,
  maximumAge: 30000,
});

const FALLBACK_ACCURACY_OPTIONS = Object.freeze({
  enableHighAccuracy: false,
  timeout: 4000,
  maximumAge: 300000,
});

function formatGeolocationError(error) {
  switch (error?.code) {
    case 1:
      return '위치 권한이 거부되었습니다. 브라우저 설정에서 위치 권한을 허용해 주세요.';
    case 2:
      return '현재 위치 정보를 확인할 수 없어 기본 위치로 표시합니다.';
    case 3:
      return '현재 위치 확인 시간이 초과되어 기본 위치로 표시합니다.';
    default:
      return '현재 위치를 가져올 수 없어 기본 위치로 표시합니다.';
  }
}

/**
 * Resolves the user's current GPS geolocation with timeout/fallback handling,
 * secure-context detection, unmount guards, and on-demand refresh support.
 */
export function useGeolocation(defaultCenter = MAP_CONFIG.DEFAULT_CENTER) {
  const [center, setCenter] = useState(() => GeoLocation.fromRaw(defaultCenter));
  const [isLoading, setIsLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(true);
  const [hasLocation, setHasLocation] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [locateSeq, setLocateSeq] = useState(0);
  const [manualLocateSeq, setManualLocateSeq] = useState(0);

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  const requestPosition = useCallback((isManual = false) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      setErrorMessage('HTTPS 또는 localhost 환경에서만 GPS 현재 위치를 사용할 수 있습니다.');
      setIsLoading(false);
      setIsLocating(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setErrorMessage('이 브라우저에서는 GPS 위치 기능을 지원하지 않습니다.');
      setIsLoading(false);
      setIsLocating(false);
      return;
    }

    setIsLocating(true);

    const handleSuccess = (position) => {
      if (!isMountedRef.current || requestIdRef.current !== requestId) {
        return;
      }
      const nextCenter = new GeoLocation(
        position?.coords?.latitude,
        position?.coords?.longitude
      );
      if (nextCenter.isValid()) {
        setCenter(nextCenter);
        setHasLocation(true);
        setErrorMessage(null);
        setLocateSeq((prev) => prev + 1);
        if (isManual) {
          setManualLocateSeq((prev) => prev + 1);
        }
      } else {
        setErrorMessage('올바른 위치 좌표를 확인할 수 없어 기본 위치로 표시합니다.');
      }
      setIsLoading(false);
      setIsLocating(false);
    };

    const handleFinalError = (error) => {
      if (!isMountedRef.current || requestIdRef.current !== requestId) {
        return;
      }
      setErrorMessage(formatGeolocationError(error));
      setIsLoading(false);
      setIsLocating(false);
    };

    navigator.geolocation.getCurrentPosition(
      handleSuccess,
      (error) => {
        if (!isMountedRef.current || requestIdRef.current !== requestId) {
          return;
        }
        // Retry once with standard accuracy when high-accuracy GPS times out or is unavailable
        if (error?.code === 2 || error?.code === 3) {
          navigator.geolocation.getCurrentPosition(
            handleSuccess,
            handleFinalError,
            FALLBACK_ACCURACY_OPTIONS
          );
          return;
        }
        handleFinalError(error);
      },
      HIGH_ACCURACY_OPTIONS
    );
  }, []);

  const refreshLocation = useCallback(() => {
    requestPosition(true);
  }, [requestPosition]);

  useEffect(() => {
    isMountedRef.current = true;
    requestPosition(false);

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [requestPosition]);

  return {
    center,
    isLoading,
    isLocating,
    hasLocation,
    errorMessage,
    locateSeq,
    manualLocateSeq,
    refreshLocation,
  };
}
