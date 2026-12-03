import ResponsiveView from '../component/adaptive/ResponsiveView';
import Header from '../component/Header';
import TimeModal from '../component/modal/TimeModal';
import MobileTimeSelectView from '../component/mobile/MobileTimeSelectView';

function ReserTime() {
  return (
    <ResponsiveView
      mobile={<MobileTimeSelectView />}
      desktop={
        <div>
          <Header />
          <TimeModal />
        </div>
      }
    />
  );
}

export default ReserTime;
