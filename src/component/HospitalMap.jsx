import { Map, MapMarker } from 'react-kakao-maps-sdk';
import { MAP_CONFIG } from '../config/constants';
import { useHospitalMap } from '../hooks/useHospitalMap';
import nearMarkerImage from '../img/near01.gif';
import HospitalDetailModal from './HospitalDetailModal';
import styles from './KakaoMap.module.css';

/**
 * Reusable Kakao hospital map supporting both:
 *  - multi-category exploration with reservation (main page)
 *  - single-category nearest-hospital suggestion (chatbot recommendation pages)
 */
function HospitalMap({
  categories,
  useSuggestLabel = false,
  highlightNearest = false,
  allowReservation = false,
  currentMarkerSize = MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN,
}) {
  const {
    center,
    isLoading,
    hospitals,
    showMarkers,
    selectedHospital,
    isModalOpen,
    nearestMarkerIndex,
    loadCategory,
    selectHospitalByName,
    closeModal,
  } = useHospitalMap({ highlightNearest });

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

      <Map center={center.toPosition()} className={styles.map} level={MAP_CONFIG.DEFAULT_LEVEL}>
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
              onClick={() => selectHospitalByName(hospital.name)}
              image={resolveMarkerImage(hospital, index)}
            />
          ))}

        {isModalOpen && (
          <HospitalDetailModal
            hospital={selectedHospital}
            onClose={closeModal}
            allowReservation={allowReservation}
          />
        )}
      </Map>
    </>
  );
}

export default HospitalMap;
