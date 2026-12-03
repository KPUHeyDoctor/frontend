import { useCallback, useEffect, useState } from 'react';
import { MAP_CONFIG } from '../config/constants';
import { useHospitalMap } from '../hooks/useHospitalMap';
import { useKakaoMapSdk } from '../hooks/useKakaoMapSdk';
import HospitalDetailModal from './HospitalDetailModal';
import KakaoMapCanvas from './KakaoMapCanvas';
import { LocateIcon } from './mobile/MobileIcons';
import styles from './KakaoMap.module.css';

/**
 * Reusable Kakao hospital map supporting both:
 *  - multi-category exploration with reservation (main page)
 *  - single-category nearest-hospital suggestion (chatbot recommendation pages)
 */
function HospitalMap({
  categories,
  initialCategory = null,
  useSuggestLabel = false,
  highlightNearest = false,
  allowReservation = false,
  currentMarkerSize = MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN,
}) {
  const {
    isReady: isMapReady,
    isLoading: isMapLoading,
    errorMessage: mapSdkError,
    retry: retryMapSdk,
  } = useKakaoMapSdk();

  const {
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
  } = useHospitalMap({ highlightNearest });

  const [infoNotice, setInfoNotice] = useState('');

  useEffect(() => {
    if (
      initialCategory &&
      categories.some((category) => category.key === initialCategory)
    ) {
      loadCategory(initialCategory);
    }
  }, [initialCategory, categories, loadCategory]);

  useEffect(() => {
    if (!infoNotice) {
      return undefined;
    }
    const timerId = setTimeout(() => {
      setInfoNotice('');
    }, 4500);
    return () => clearTimeout(timerId);
  }, [infoNotice]);

  useEffect(() => {
    if (geoErrorMessage) {
      setInfoNotice(geoErrorMessage);
    }
  }, [geoErrorMessage]);

  const handleSelectHospital = useCallback(
    (hospitalOrName) => {
      if (typeof hospitalOrName === 'string') {
        selectHospitalByName(hospitalOrName);
      } else if (hospitalOrName?.name) {
        selectHospitalByName(hospitalOrName.name, hospitalOrName);
      }
    },
    [selectHospitalByName]
  );

  const statusNotice = !mapSdkError ? errorMessage || infoNotice : '';

  return (
    <>
      <div className={styles.hoslist}>
        <div className={styles.btns}>
          {categories.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => loadCategory(category.key)}
            >
              {useSuggestLabel ? category.suggestLabel : category.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.mapContainer} data-kakao-map="true">
        {statusNotice && (
          <div className={styles.statusToast} role="status">
            {statusNotice}
          </div>
        )}

        {isMapReady ? (
          <KakaoMapCanvas
            center={center}
            locateSeq={locateSeq}
            manualLocateSeq={manualLocateSeq}
            level={MAP_CONFIG.DEFAULT_LEVEL}
            className={styles.map}
            showCurrentLocation={!isLoading && center.isValid()}
            currentMarkerSize={currentMarkerSize}
            hospitals={hospitals}
            showMarkers={showMarkers}
            highlightNearest={highlightNearest}
            nearestMarkerIndex={nearestMarkerIndex}
            focusHospital={selectedHospital}
            onSelectHospital={handleSelectHospital}
            onViewportAdjusted={setInfoNotice}
          />
        ) : isMapLoading ? (
          <div className={styles.mapFallback} role="status">
            <p className={styles.mapFallbackText}>카카오맵을 불러오는 중입니다...</p>
          </div>
        ) : (
          <div className={styles.mapFallback} role="alert">
            <div className={styles.mapFallbackCard}>
              <p className={styles.mapFallbackTitle}>카카오맵을 표시할 수 없습니다</p>
              <p className={styles.mapFallbackDetail}>{mapSdkError}</p>
              <button
                type="button"
                className={styles.mapRetryBtn}
                onClick={retryMapSdk}
              >
                다시 시도
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className={`${styles.gpsBtn} ${hasLocation ? styles.gpsBtnActive : ''}`}
          onClick={refreshLocation}
          disabled={isLocating}
          aria-label="현재 위치로 이동"
          aria-busy={isLocating}
          title="현재 위치(GPS)로 이동"
        >
          <LocateIcon size={20} />
        </button>
      </div>

      {isModalOpen && (
        <HospitalDetailModal
          hospital={selectedHospital}
          onClose={closeModal}
          allowReservation={allowReservation}
        />
      )}
    </>
  );
}

export default HospitalMap;
