import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Hospital } from '../domain/Hospital';
import { hospitalService } from '../services';
import { useGeolocation } from './useGeolocation';

/**
 * Manages hospital map state: geolocation, category fetching, nearest-marker calculation,
 * and selected hospital modal detail fetching with AbortController cleanup.
 */
export function useHospitalMap({ highlightNearest = false } = {}) {
  const {
    center,
    isLoading,
    isLocating,
    hasLocation,
    errorMessage: geoErrorMessage,
    locateSeq,
    manualLocateSeq,
    refreshLocation,
  } = useGeolocation();
  const [hospitals, setHospitals] = useState([]);
  const [showMarkers, setShowMarkers] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const categoryAbortRef = useRef(null);
  const detailAbortRef = useRef(null);

  useEffect(() => () => {
    categoryAbortRef.current?.abort();
    detailAbortRef.current?.abort();
  }, []);

  const loadCategory = useCallback(async (categoryKey) => {
    categoryAbortRef.current?.abort();
    const controller = new AbortController();
    categoryAbortRef.current = controller;

    setErrorMessage('');
    try {
      const list = await hospitalService.fetchByCategory(categoryKey, {
        signal: controller.signal,
      });
      setHospitals(list);
      setShowMarkers(true);
    } catch (error) {
      if (error?.code !== 'REQUEST_CANCELED') {
        setErrorMessage(error?.message || '병원 목록을 불러오지 못했습니다.');
      }
    }
  }, []);

  const selectHospitalByName = useCallback(async (hospitalName, fallbackHospital = null) => {
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;

    setErrorMessage('');
    if (fallbackHospital) {
      setSelectedHospital(fallbackHospital);
      setIsModalOpen(true);
    }

    try {
      const detail = await hospitalService.fetchDetailByName(hospitalName, {
        signal: controller.signal,
      });
      if (detail) {
        setSelectedHospital(detail);
        setIsModalOpen(true);
      }
    } catch (error) {
      if (error?.code !== 'REQUEST_CANCELED' && !fallbackHospital) {
        setErrorMessage(error?.message || '병원 상세 정보를 불러오지 못했습니다.');
      }
    }
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedHospital(null);
  }, []);

  const nearestMarkerIndex = useMemo(() => {
    if (!highlightNearest || hospitals.length === 0) {
      return null;
    }
    return Hospital.findNearestIndex(hospitals, center);
  }, [highlightNearest, hospitals, center]);

  return {
    center,
    isLoading,
    isLocating,
    hasLocation,
    geoErrorMessage,
    locateSeq,
    manualLocateSeq,
    refreshLocation,
    hospitals,
    showMarkers,
    selectedHospital,
    isModalOpen,
    nearestMarkerIndex,
    errorMessage,
    loadCategory,
    selectHospitalByName,
    closeModal,
  };
}
