import { HOSPITAL_CATEGORY_LIST, MAP_CONFIG } from '../config/constants';
import HospitalMap from './HospitalMap';

function KakaoMap({ initialCategory = 'all' }) {
  return (
    <HospitalMap
      categories={HOSPITAL_CATEGORY_LIST}
      initialCategory={initialCategory}
      allowReservation
      currentMarkerSize={MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN}
    />
  );
}

export default KakaoMap;
