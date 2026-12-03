import { MAP_CONFIG } from '../config/constants';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import Header from '../component/Header';
import HospitalMap from '../component/HospitalMap';
import MobileMapView from '../component/mobile/MobileMapView';

/**
 * Unified chatbot-recommended single-category hospital map page
 * (replaces duplicated ChatNaePage, ChatEbinPage, ChatKidsPage, and ChatBonePage).
 */
function CategoryHospitalPage({ category }) {
  return (
    <ResponsiveView
      mobile={
        <MobileMapView
          title={`${category.label} 추천 병원`}
          showBack
          categories={[category]}
          initialCategory={category.key}
          useSuggestLabel
          highlightNearest
          allowReservation
          currentMarkerSize={MAP_CONFIG.MARKER_SIZES.CURRENT_CATEGORY}
        />
      }
      desktop={
        <>
          <Header />
          <div style={{ paddingTop: 'calc(var(--header-height) + var(--safe-top) + 8px)' }}>
            <HospitalMap
              categories={[category]}
              useSuggestLabel
              highlightNearest
              currentMarkerSize={MAP_CONFIG.MARKER_SIZES.CURRENT_CATEGORY}
            />
          </div>
        </>
      }
    />
  );
}

export default CategoryHospitalPage;
