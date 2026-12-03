import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import Chooselog from '../component/Chooselog';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function ChooseLogin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="로그인 선택"
          backTo={ROUTES.HOME}
          footerPrompt="아직 회원이 아니신가요?"
          footerLabel="회원가입"
          footerTo={ROUTES.CHOOSE_JOIN}
        >
          <Chooselog />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <Chooselog />
        </div>
      }
    />
  );
}

export default ChooseLogin;
