import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import EntJoin from '../component/EntJoin';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function EnterJoin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="기업 회원가입"
          backTo={ROUTES.CHOOSE_JOIN}
          footerPrompt="이미 병원 계정이 있으신가요?"
          footerLabel="로그인"
          footerTo={ROUTES.ENTERPRISE_LOGIN}
        >
          <EntJoin />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <EntJoin />
        </div>
      }
    />
  );
}

export default EnterJoin;
