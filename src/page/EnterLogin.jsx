import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import EntLog from '../component/EntLog';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function EnterLogin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="기업 회원 로그인"
          backTo={ROUTES.CHOOSE_LOGIN}
          footerPrompt="병원 계정이 없으신가요?"
          footerLabel="기업 회원가입"
          footerTo={ROUTES.ENTERPRISE_JOIN}
        >
          <EntLog />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <EntLog />
        </div>
      }
    />
  );
}

export default EnterLogin;
