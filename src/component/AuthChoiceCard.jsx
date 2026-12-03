import { Link } from 'react-router-dom';
import memberImg from '../img/member.png';
import enterImg from '../img/enter.png';

/**
 * Shared member/enterprise selection screen for Login and Join entry pages.
 */
function AuthChoiceCard({
  styles,
  headerClassName,
  bannerSrc,
  bannerAlt,
  memberRoute,
  memberLabel,
  enterpriseRoute,
  enterpriseLabel,
}) {
  return (
    <div className={styles.bg}>
      <div className={styles[headerClassName]}>
        <img src={bannerSrc} alt={bannerAlt} />
      </div>
      <span className={styles.chosbtn}>
        <Link to={memberRoute}>
          <button type="button" className={styles.mem}>
            <img src={memberImg} alt="일반 회원" className={styles.memrec} />
            {memberLabel}
          </button>
        </Link>
        <Link to={enterpriseRoute}>
          <button type="button" className={styles.enter}>
            <img src={enterImg} alt="기업 회원" className={styles.entrec} />
            {enterpriseLabel}
          </button>
        </Link>
      </span>
    </div>
  );
}

export default AuthChoiceCard;
