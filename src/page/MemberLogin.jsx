import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import MemLog from '../component/MemLog';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function MemberLogin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="일반 회원 로그인"
          backTo={ROUTES.CHOOSE_LOGIN}
          footerPrompt="처음이신가요?"
          footerLabel="일반 회원가입"
          footerTo={ROUTES.MEMBER_JOIN}
        >
          <MemLog />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <MemLog />
        </div>
      }
    />
  );
}

export default MemberLogin;
