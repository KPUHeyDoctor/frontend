import ResponsiveView from '../component/adaptive/ResponsiveView';
import Header from '../component/Header';
import DoctorModal from '../component/modal/DoctorModal';
import MobileDoctorSelectView from '../component/mobile/MobileDoctorSelectView';

function ReserDoc() {
  return (
    <ResponsiveView
      mobile={<MobileDoctorSelectView />}
      desktop={
        <div>
          <Header />
          <DoctorModal />
        </div>
      }
    />
  );
}

export default ReserDoc;
