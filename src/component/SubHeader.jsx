import { Link } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import LogoImg from '../img/heydoctor.png';
import styles from './SubHeader.module.css';

function SubHeader() {
  return (
    <div className={styles.subheader}>
      <Link to={ROUTES.HOME}>
        <img src={LogoImg} alt="HeyDoctor 로고" className={styles.logo} />
      </Link>
    </div>
  );
}

export default SubHeader;
