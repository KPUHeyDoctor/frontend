import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { authService, sessionManager } from '../services';
import LogoImg from '../img/heydoctor.png';
import styles from './Header.module.css';

/**
 * Unified top navigation bar shared by member and enterprise layouts.
 */
function NavigationHeader({ mode = 'member' }) {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [displayName, setDisplayName] = useState('');

  const isEnterprise = mode === 'enterprise';

  useEffect(() => {
    const authenticated = isEnterprise
      ? sessionManager.isEnterpriseAuthenticated()
      : sessionManager.isMemberAuthenticated();

    if (authenticated) {
      setIsLoggedIn(true);
      setDisplayName(
        isEnterprise ? sessionManager.getEnterpriseName() : sessionManager.getUserName()
      );
    } else {
      setIsLoggedIn(false);
      setDisplayName('');
    }
  }, [isEnterprise]);

  const handleLogout = (event) => {
    event.preventDefault();
    authService.logout();
    setIsLoggedIn(false);
    setDisplayName('');
    navigate(ROUTES.HOME, { replace: true });
  };

  return (
    <div className={styles.header}>
      <Link to={ROUTES.HOME}>
        <img src={LogoImg} alt="HeyDoctor 로고" className={styles.logo} />
      </Link>

      <ul className={styles.userlist}>
        {isLoggedIn ? (
          <>
            <li>
              <span className={styles.login}>{displayName}</span>
            </li>
            <li>
              <Link to={ROUTES.MY_PAGE} className={styles.mypage}>
                {isEnterprise ? 'Details' : 'MyPage'}
              </Link>
            </li>
            <li>
              <a href={ROUTES.HOME} className={styles.logout} onClick={handleLogout}>
                LogOut
              </a>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to={ROUTES.CHOOSE_LOGIN} className={styles.login}>
                Login
              </Link>
            </li>
            <li>
              <Link to={ROUTES.CHOOSE_JOIN} className={styles.join}>
                Join
              </Link>
            </li>
          </>
        )}
      </ul>
    </div>
  );
}

export default NavigationHeader;
