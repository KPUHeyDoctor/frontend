import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ENV } from '../../config/env';
import { ROUTES } from '../../config/routes';
import { UrlValidator } from '../../core/UrlValidator';
import { authService, sessionManager } from '../../services';
import LogoImg from '../../img/heydoctor.png';
import MobileBanner from './MobileBanner';
import {
  BackArrowIcon,
  ChatConsultIcon,
  ClipboardIcon,
  HomeIcon,
  LogoutIcon,
  MapPinIcon,
  UserIcon,
} from './MobileIcons';
import styles from './MobileAppShell.module.css';

/**
 * Native-grade Mobile App Shell designed for iOS App Store & Google Play release.
 * Provides a fixed-frame layout with:
 *   Top App Bar -> Top Banner -> Scrollable/Map Body -> Bottom Banner -> Bottom Tab Bar
 */
function MobileAppShell({
  title = '',
  showBack = false,
  backTo = null,
  mode = 'member',
  fullBleed = false,
  showTopBanner = true,
  showBottomBanner = true,
  children,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [authState, setAuthState] = useState({
    isLoggedIn: false,
    displayName: '',
    isEnterprise: false,
  });

  const isEnterpriseMode = mode === 'enterprise';

  useEffect(() => {
    const enterpriseAuth = sessionManager.isEnterpriseAuthenticated();
    const memberAuth = sessionManager.isMemberAuthenticated();

    if (isEnterpriseMode || enterpriseAuth) {
      setAuthState({
        isLoggedIn: enterpriseAuth,
        displayName: enterpriseAuth ? sessionManager.getEnterpriseName() : '',
        isEnterprise: true,
      });
    } else {
      setAuthState({
        isLoggedIn: memberAuth,
        displayName: memberAuth ? sessionManager.getUserName() : '',
        isEnterprise: false,
      });
    }
  }, [isEnterpriseMode, location.pathname]);

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME, { replace: true });
    }
  };

  const handleLogout = () => {
    authService.logout();
    setAuthState({
      isLoggedIn: false,
      displayName: '',
      isEnterprise: isEnterpriseMode,
    });
    navigate(ROUTES.HOME, { replace: true });
  };

  const isPathMatch = (targets) => targets.includes(location.pathname);

  const memberTabs = [
    {
      id: 'home',
      label: '홈',
      icon: HomeIcon,
      active: isPathMatch([ROUTES.HOME]),
      onClick: () => navigate(ROUTES.HOME),
    },
    {
      id: 'map',
      label: '병원지도',
      icon: MapPinIcon,
      active: isPathMatch([
        ROUTES.MAP,
        ROUTES.CHAT_NAE,
        ROUTES.CHAT_EBIN,
        ROUTES.CHAT_KIDS,
        ROUTES.CHAT_BONE,
      ]),
      onClick: () => navigate(ROUTES.MAP),
    },
    {
      id: 'consult',
      label: '챗봇상담',
      icon: ChatConsultIcon,
      active: false,
      onClick: () => UrlValidator.openExternal(ENV.KAKAO_CHAT_URL),
    },
    {
      id: 'my',
      label: '마이',
      icon: UserIcon,
      active: isPathMatch([
        ROUTES.MY_PAGE,
        ROUTES.CHOOSE_LOGIN,
        ROUTES.CHOOSE_JOIN,
        ROUTES.MEMBER_LOGIN,
        ROUTES.MEMBER_JOIN,
      ]),
      onClick: () => navigate(ROUTES.MY_PAGE),
    },
  ];

  const enterpriseTabs = [
    {
      id: 'enterprise',
      label: '예약관리',
      icon: ClipboardIcon,
      active: isPathMatch([ROUTES.ENTERPRISE_MAIN]),
      onClick: () => navigate(ROUTES.ENTERPRISE_MAIN),
    },
    {
      id: 'map',
      label: '병원지도',
      icon: MapPinIcon,
      active: isPathMatch([ROUTES.MAP]),
      onClick: () => navigate(ROUTES.MAP),
    },
    {
      id: 'home',
      label: '홈',
      icon: HomeIcon,
      active: isPathMatch([ROUTES.HOME]),
      onClick: () => navigate(ROUTES.HOME),
    },
    {
      id: 'logout',
      label: authState.isLoggedIn ? '로그아웃' : '로그인',
      icon: authState.isLoggedIn ? LogoutIcon : UserIcon,
      active: false,
      onClick: authState.isLoggedIn
        ? handleLogout
        : () => navigate(ROUTES.ENTERPRISE_LOGIN),
    },
  ];

  const tabs = isEnterpriseMode ? enterpriseTabs : memberTabs;

  return (
    <div className={styles.shell} data-testid="mobile-app-shell">
      <div className={styles.topChrome}>
        <header className={styles.appBar}>
          <div className={styles.appBarLeft}>
            {showBack ? (
              <>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={handleBack}
                  aria-label="이전 화면으로 이동"
                >
                  <BackArrowIcon />
                </button>
                {title && <h1 className={styles.screenTitle}>{title}</h1>}
              </>
            ) : (
              <>
                <Link to={ROUTES.HOME} className={styles.brandLink} aria-label="HeyDoctor 홈">
                  <img src={LogoImg} alt="HeyDoctor" className={styles.brandLogo} />
                </Link>
                {title && <h1 className={styles.screenTitle}>{title}</h1>}
              </>
            )}
          </div>

          <div className={styles.appBarRight}>
            {authState.isLoggedIn ? (
              <>
                <span className={styles.userGreeting}>{authState.displayName}</span>
                <button type="button" className={styles.authAction} onClick={handleLogout}>
                  로그아웃
                </button>
              </>
            ) : (
              <Link to={ROUTES.CHOOSE_LOGIN} className={styles.authAction}>
                로그인
              </Link>
            )}
          </div>
        </header>

        {showTopBanner && <MobileBanner position="top" />}
      </div>

      <main className={`${styles.body} ${fullBleed ? styles.bodyFullBleed : ''}`}>
        {children}
      </main>

      <div className={styles.bottomChrome}>
        {showBottomBanner && <MobileBanner position="bottom" />}

        <nav className={styles.tabBar} aria-label="모바일 하단 메뉴">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`${styles.tabItem} ${tab.active ? styles.tabItemActive : ''}`}
                aria-current={tab.active ? 'page' : undefined}
                onClick={tab.onClick}
              >
                <IconComponent size={22} />
                <span className={styles.tabLabel}>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default MobileAppShell;
