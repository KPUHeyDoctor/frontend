import { ROUTES } from '../config/routes';
import joinImg from '../img/join.png';
import AuthChoiceCard from './AuthChoiceCard';
import styles from './Choosejoin.module.css';

function Choosejoin() {
  return (
    <AuthChoiceCard
      styles={styles}
      headerClassName="join"
      bannerSrc={joinImg}
      bannerAlt="가입"
      memberRoute={ROUTES.MEMBER_JOIN}
      memberLabel="회원가입"
      enterpriseRoute={ROUTES.ENTERPRISE_JOIN}
      enterpriseLabel="기업가입"
    />
  );
}

export default Choosejoin;
