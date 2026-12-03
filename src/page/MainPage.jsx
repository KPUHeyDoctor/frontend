import ResponsiveView from '../component/adaptive/ResponsiveView';
import Header from '../component/Header';
import Info from '../component/Info';
import KakaoMap from '../component/KakaoMap';
import MainTec from '../component/MainTec';
import MobileHomeView from '../component/mobile/MobileHomeView';

function MainPage() {
  return (
    <ResponsiveView
      mobile={<MobileHomeView />}
      desktop={
        <>
          <Header />
          <Info />
          <MainTec />
          <KakaoMap />
        </>
      }
    />
  );
}

export default MainPage;
