import { ROUTES } from '../config/routes';
import ResponsiveView from '../component/adaptive/ResponsiveView';
import Choosejoin from '../component/Choosejoin';
import SubHeader from '../component/SubHeader';
import MobileAuthShell from '../component/mobile/MobileAuthShell';

function ChooseJoin() {
  return (
    <ResponsiveView
      mobile={
        <MobileAuthShell
          title="회원가입 선택"
          backTo={ROUTES.HOME}
          footerPrompt="이미 계정이 있으신가요?"
          footerLabel="로그인"
          footerTo={ROUTES.CHOOSE_LOGIN}
        >
          <Choosejoin />
        </MobileAuthShell>
      }
      desktop={
        <div>
          <SubHeader />
          <Choosejoin />
        </div>
      }
    />
  );
}

export default ChooseJoin;
