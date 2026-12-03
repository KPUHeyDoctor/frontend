import ResponsiveView from '../component/adaptive/ResponsiveView';
import Mypage from '../component/Mypage';
import SubHeader from '../component/SubHeader';
import MobileMyPageView from '../component/mobile/MobileMyPageView';

function MyPage() {
  return (
    <ResponsiveView
      mobile={<MobileMyPageView />}
      desktop={
        <>
          <SubHeader />
          <Mypage />
        </>
      }
    />
  );
}

export default MyPage;
