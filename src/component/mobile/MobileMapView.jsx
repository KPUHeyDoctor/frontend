import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MAP_CONFIG } from '../../config/constants';
import { ROUTES } from '../../config/routes';
import { useHospitalMap } from '../../hooks/useHospitalMap';
import { useKakaoMapSdk } from '../../hooks/useKakaoMapSdk';
import { reservationService } from '../../services';
import KakaoMapCanvas from '../KakaoMapCanvas';
import MobileAppShell from './MobileAppShell';
import {
  ChevronRightIcon,
  CloseIcon,
  ListIcon,
  LocateIcon,
  MapPinIcon,
  PhoneIcon,
} from './MobileIcons';
import styles from './MobileMapView.module.css';

/**
 * Full-bleed mobile hospital map experience with floating category pills,
 * GPS recenter control, proximity-sorted hospital list sheet, and bottom detail sheet.
 */
function MobileMapView({
  title = '주변 병원 지도',
  showBack = false,
  categories,
  initialCategory = null,
  useSuggestLabel = false,
  highlightNearest = false,
  allowReservation = true,
  currentMarkerSize = MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN,
}) {
  const navigate = useNavigate();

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

  const resolvedInitialKey = useMemo(() => {
    if (
      initialCategory &&
      categories.some((category) => category.key === initialCategory)
    ) {
      return initialCategory;
    }
    return categories[0]?.key || null;
  }, [categories, initialCategory]);

  const [activeCategory, setActiveCategory] = useState(resolvedInitialKey);
  const [isListOpen, setIsListOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [infoNotice, setInfoNotice] = useState('');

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

  useEffect(() => {
    if (resolvedInitialKey) {
      setActiveCategory(resolvedInitialKey);
      loadCategory(resolvedInitialKey);
    }
  }, [resolvedInitialKey, loadCategory]);

  const sortedHospitals = useMemo(() => {
    if (!Array.isArray(hospitals) || hospitals.length === 0) {
      return [];
    }
    return [...hospitals].sort(
      (a, b) => a.distanceKmFrom(center) - b.distanceKmFrom(center)
    );
  }, [hospitals, center]);

  const handleCategorySelect = (categoryKey) => {
    setActiveCategory(categoryKey);
    closeModal();
    loadCategory(categoryKey);
  };

  const handleSelectHospital = useCallback(
    (hospitalOrName) => {
      setIsListOpen(false);
      if (typeof hospitalOrName === 'string') {
        selectHospitalByName(hospitalOrName);
      } else if (hospitalOrName?.name) {
        selectHospitalByName(hospitalOrName.name, hospitalOrName);
      }
    },
    [selectHospitalByName]
  );

  const handleReserveClick = async () => {
    if (!selectedHospital?.name || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const doctorData = await reservationService.fetchDoctorsByEnterprise(
        selectedHospital.name
      );
      navigate(ROUTES.DOCTOR_MODAL, {
        state: { doctorData, selectedName: selectedHospital.name },
      });
    } catch (error) {
      alert(error?.message || '의사 정보를 불러오지 못했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const sanitizeTelHref = (phone) => {
    const digits = String(phone || '').replace(/[^\d+]/g, '');
    return digits ? `tel:${digits}` : null;
  };

  const selectedPhoneHref = selectedHospital
    ? sanitizeTelHref(selectedHospital.phone)
    : null;
  const statusNotice = !mapSdkError ? errorMessage || infoNotice : '';

  return (
    <MobileAppShell title={title} showBack={showBack} fullBleed>
      <div className={styles.mapStage} data-kakao-map="true">
        <div className={styles.filterBar} role="group" aria-label="진료과 필터">
          {categories.map((category) => {
            const isActive = activeCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                aria-pressed={isActive}
                className={`${styles.filterChip} ${
                  isActive ? styles.filterChipActive : ''
                }`}
                onClick={() => handleCategorySelect(category.key)}
              >
                {useSuggestLabel ? category.suggestLabel : category.label}
              </button>
            );
          })}
        </div>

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
            className={styles.mapCanvas}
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

        {!isModalOpen && !isListOpen && (
          <>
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

            <button
              type="button"
              className={styles.listToggleBtn}
              onClick={() => setIsListOpen(true)}
            >
              <ListIcon size={17} />
              목록 보기 ({sortedHospitals.length})
            </button>
          </>
        )}

        {isListOpen && (
          <>
            <div
              className={styles.sheetBackdrop}
              onClick={() => setIsListOpen(false)}
              aria-hidden="true"
            />
            <section
              className={styles.sheet}
              role="dialog"
              aria-modal="true"
              aria-label="주변 병원 목록"
            >
              <div className={styles.sheetHandle} />
              <div className={styles.sheetHeader}>
                <h2 className={styles.sheetTitle}>
                  가까운 병원 ({sortedHospitals.length})
                </h2>
                <button
                  type="button"
                  className={styles.sheetClose}
                  onClick={() => setIsListOpen(false)}
                  aria-label="목록 닫기"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className={styles.sheetBody}>
                {sortedHospitals.length === 0 ? (
                  <p className={styles.emptyText}>표시할 병원 정보가 없습니다.</p>
                ) : (
                  <ul className={styles.hospitalList}>
                    {sortedHospitals.map((hospital) => {
                      const isOpen = hospital.isOpenAt();
                      const distanceKm = hospital.distanceKmFrom(center);
                      const distanceLabel = Number.isFinite(distanceKm)
                        ? `${distanceKm.toFixed(1)}km`
                        : '';
                      return (
                        <li key={hospital.id}>
                          <button
                            type="button"
                            className={styles.hospitalRow}
                            onClick={() => handleSelectHospital(hospital)}
                          >
                            <span className={styles.hospitalRowInfo}>
                              <span className={styles.hospitalName}>{hospital.name}</span>
                              <span className={styles.hospitalMeta}>
                                <span
                                  className={
                                    isOpen ? styles.statusOpen : styles.statusClosed
                                  }
                                >
                                  {isOpen ? '진료중' : '진료종료'}
                                </span>
                                {distanceLabel ? ` · ${distanceLabel}` : ''}
                                {hospital.businessHours ? ` · ${hospital.businessHours}` : ''}
                              </span>
                            </span>
                            <ChevronRightIcon size={18} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}

        {isModalOpen && selectedHospital && (
          <>
            <div
              className={styles.sheetBackdrop}
              onClick={closeModal}
              aria-hidden="true"
            />
            <section
              className={styles.sheet}
              role="dialog"
              aria-modal="true"
              aria-label={selectedHospital.name}
            >
              <div className={styles.sheetHandle} />
              <div className={styles.sheetHeader}>
                <h2 className={styles.sheetTitle}>{selectedHospital.name}</h2>
                <button
                  type="button"
                  className={styles.sheetClose}
                  onClick={closeModal}
                  aria-label="병원 상세 닫기"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <div className={styles.sheetBody}>
                <div className={styles.detailList}>
                  {selectedHospital.address && (
                    <p className={styles.detailMetaLine}>
                      <MapPinIcon size={18} />
                      <span>{selectedHospital.address}</span>
                    </p>
                  )}

                  {selectedHospital.phone && (
                    <p className={styles.detailMetaLine}>
                      <PhoneIcon size={18} />
                      {selectedPhoneHref ? (
                        <a href={selectedPhoneHref} className={styles.phoneLink}>
                          {selectedHospital.phone}
                        </a>
                      ) : (
                        <span>{selectedHospital.phone}</span>
                      )}
                    </p>
                  )}

                  {allowReservation && (
                    <button
                      type="button"
                      className={styles.reserveBtn}
                      onClick={handleReserveClick}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? '의료진 정보 불러오는 중...' : '이 병원 예약하기'}
                    </button>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </MobileAppShell>
  );
}

export default MobileMapView;
