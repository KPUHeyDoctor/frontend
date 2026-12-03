import ResponsiveView from '../component/adaptive/ResponsiveView';
import EnterHeader from '../component/EnterHeader';
import EnterMain from '../component/EnterMain';
import MobileEnterpriseView from '../component/mobile/MobileEnterpriseView';

function EntMainPage() {
  return (
    <ResponsiveView
      mobile={<MobileEnterpriseView />}
      desktop={
        <>
          <EnterHeader />
          <EnterMain />
        </>
      }
    />
  );
}

export default EntMainPage;
