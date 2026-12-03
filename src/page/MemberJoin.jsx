import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import MemJoin from '../component/MemJoin';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function MemberJoin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="일반 회원가입"
          backTo={ROUTES.CHOOSE_JOIN}
          footerPrompt="이미 계정이 있으신가요?"
          footerLabel="로그인"
          footerTo={ROUTES.MEMBER_LOGIN}
        >
          <MemJoin />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <MemJoin />
        </div>
      }
    />
  );
}

export default MemberJoin;
