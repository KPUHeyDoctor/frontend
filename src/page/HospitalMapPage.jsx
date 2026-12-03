import { useSearchParams } from 'react-router-dom';
import { HOSPITAL_CATEGORY_LIST, MAP_CONFIG } from '../config/constants';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import Header from '../component/Header';
import KakaoMap from '../component/KakaoMap';
import MobileMapView from '../component/mobile/MobileMapView';

/**
 * Dedicated hospital map route (`/map`) supporting query-based category preselection
 * (e.g., `/map?category=nae`) with full-bleed Mobile UI vs Web layout.
 */
function HospitalMapPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  return (
    <ResponsiveView
      mobile={
        <MobileMapView
          title="주변 병원 지도"
          categories={HOSPITAL_CATEGORY_LIST}
          initialCategory={initialCategory}
          highlightNearest
          allowReservation
          currentMarkerSize={MAP_CONFIG.MARKER_SIZES.CURRENT_MAIN}
        />
      }
      desktop={
        <>
          <Header />
          <div style={{ paddingTop: 'calc(var(--header-height) + var(--safe-top) + 8px)' }}>
            <KakaoMap initialCategory={initialCategory} />
          </div>
        </>
      }
    />
  );
}

export default HospitalMapPage;
