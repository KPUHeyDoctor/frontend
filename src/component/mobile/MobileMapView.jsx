import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map, MapMarker } from 'react-kakao-maps-sdk';
import { MAP_CONFIG } from '../../config/constants';
import { ROUTES } from '../../config/routes';
import { useHospitalMap } from '../../hooks/useHospitalMap';
import { reservationService } from '../../services';
import nearMarkerImage from '../../img/near01.gif';
import MobileAppShell from './MobileAppShell';
import {
  ChevronRightIcon,
  CloseIcon,
  ListIcon,
  MapPinIcon,
  PhoneIcon,
} from './MobileIcons';
import styles from './MobileMapView.module.css';

/**
 * Full-bleed mobile hospital map experience with floating category pills,
 * proximity-sorted hospital list sheet, and native-style bottom detail sheet.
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
    center,
    isLoading,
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

  const handleSelectHospital = (hospitalName) => {
    setIsListOpen(false);
    selectHospitalByName(hospitalName);
  };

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

  const resolveMarkerImage = (hospital, index) => {
    const isNearest = highlightNearest && index === nearestMarkerIndex;
    if (isNearest) {
      return {
        src: nearMarkerImage,
        size: MAP_CONFIG.MARKER_SIZES.NEAREST,
      };
    }

    return {
      src: hospital.isOpenAt()
        ? MAP_CONFIG.MARKER_ICONS.OPEN_HOSPITAL
        : MAP_CONFIG.MARKER_ICONS.CLOSED_HOSPITAL,
      size: MAP_CONFIG.MARKER_SIZES.STANDARD,
    };
  };

  const sanitizeTelHref = (phone) => {
    const digits = String(phone || '').replace(/[^\d+]/g, '');
    return digits ? `tel:${digits}` : null;
  };

  const selectedPhoneHref = selectedHospital
    ? sanitizeTelHref(selectedHospital.phone)
    : null;

  return (
    <MobileAppShell title={title} showBack={showBack} fullBleed>
      <div className={styles.mapStage}>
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

        {errorMessage && (
          <div className={styles.statusToast} role="status">
            {errorMessage}
          </div>
        )}

        <Map
          center={center.toPosition()}
          className={styles.mapCanvas}
          level={MAP_CONFIG.DEFAULT_LEVEL}
        >
          {!isLoading && (
            <MapMarker
              position={center.toPosition()}
              image={{
                src: MAP_CONFIG.MARKER_ICONS.CURRENT_LOCATION,
                size: currentMarkerSize,
              }}
            />
          )}

          {showMarkers &&
            hospitals.map((hospital, index) => (
              <MapMarker
                key={hospital.id}
                position={hospital.position}
                title={hospital.name}
                onClick={() => handleSelectHospital(hospital.name)}
                image={resolveMarkerImage(hospital, index)}
              />
            ))}
        </Map>

        {!isModalOpen && !isListOpen && (
          <button
            type="button"
            className={styles.listToggleBtn}
            onClick={() => setIsListOpen(true)}
          >
            <ListIcon size={17} />
            목록 보기 ({sortedHospitals.length})
          </button>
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
                            onClick={() => handleSelectHospital(hospital.name)}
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
