import { ROUTES } from '../config/routes';
import loginImg from '../img/login.png';
import AuthChoiceCard from './AuthChoiceCard';
import styles from './Chooselog.module.css';

function Chooselog() {
  return (
    <AuthChoiceCard
      styles={styles}
      headerClassName="log"
      bannerSrc={loginImg}
      bannerAlt="로그인"
      memberRoute={ROUTES.MEMBER_LOGIN}
      memberLabel="회원로그인"
      enterpriseRoute={ROUTES.ENTERPRISE_LOGIN}
      enterpriseLabel="기업로그인"
    />
  );
}

export default Chooselog;
