import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HOSPITAL_CATEGORY_LIST } from '../../config/constants';
import { ENV } from '../../config/env';
import { ROUTES } from '../../config/routes';
import { UrlValidator } from '../../core/UrlValidator';
import { reservationService, sessionManager } from '../../services';
import MobileAppShell from './MobileAppShell';
import {
  BoneIcon,
  ChatConsultIcon,
  ChevronRightIcon,
  ClipboardIcon,
  EntIcon,
  HospitalCrossIcon,
  KidsIcon,
  MapPinIcon,
  StethoscopeIcon,
  UserIcon,
} from './MobileIcons';
import styles from './MobileHomeView.module.css';

const CATEGORY_ICON_MAP = Object.freeze({
  all: HospitalCrossIcon,
  nae: StethoscopeIcon,
  ebin: EntIcon,
  kids: KidsIcon,
  bone: BoneIcon,
});

/**
 * Mobile-dedicated app Home screen.
 * Replaces desktop marketing banners with immediate hospital discovery,
 * department quick-access tiles, AI chatbot triage, and reservation shortcuts.
 */
function MobileHomeView() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [isEnterprise, setIsEnterprise] = useState(false);
  const [recentReservations, setRecentReservations] = useState([]);

  useEffect(() => {
    const memberName = sessionManager.getUserName();
    const enterpriseAuth = sessionManager.isEnterpriseAuthenticated();

    setUserName(memberName);
    setIsEnterprise(enterpriseAuth);

    if (memberName) {
      setRecentReservations(reservationService.getUserReservations(memberName).slice(0, 2));
    } else {
      setRecentReservations([]);
    }
  }, []);

  const handleCategoryClick = (categoryKey) => {
    navigate(`${ROUTES.MAP}?category=${encodeURIComponent(categoryKey)}`);
  };

  const handleOpenChatbot = () => {
    UrlValidator.openExternal(ENV.KAKAO_CHAT_URL);
  };

  return (
    <MobileAppShell>
      <div className={styles.container}>
        <section className={styles.heroSection} aria-label="빠른 병원 찾기">
          <h1 className={styles.headline}>
            {userName ? `${userName}님, 어떤 진료가 필요하세요?` : '내 주변 병원 찾기와 온라인 예약'}
          </h1>
          <p className={styles.subcopy}>
            현재 위치에서 영업 중인 병원을 확인하고 야간 진료까지 바로 예약하세요.
          </p>
          <button
            type="button"
            className={styles.primaryCta}
            onClick={() => handleCategoryClick('all')}
          >
            <MapPinIcon size={20} />
            내 주변 병원 지도 열기
          </button>
        </section>

        <section className={styles.section} aria-labelledby="mobile-dept-heading">
          <div className={styles.sectionHeader}>
            <h2 id="mobile-dept-heading" className={styles.sectionTitle}>
              진료과 바로 찾기
            </h2>
          </div>

          <div className={styles.categoryGrid}>
            {HOSPITAL_CATEGORY_LIST.map((category) => {
              const IconComponent = CATEGORY_ICON_MAP[category.key] || HospitalCrossIcon;
              return (
                <button
                  key={category.key}
                  type="button"
                  className={styles.categoryTile}
                  onClick={() => handleCategoryClick(category.key)}
                >
                  <span className={styles.categoryIcon}>
                    <IconComponent size={20} />
                  </span>
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {recentReservations.length > 0 && (
          <section className={styles.section} aria-labelledby="mobile-recent-res-heading">
            <div className={styles.sectionHeader}>
              <h2 id="mobile-recent-res-heading" className={styles.sectionTitle}>
                최근 예약 내역
              </h2>
              <Link to={ROUTES.MY_PAGE} className={styles.sectionLink}>
                전체보기
              </Link>
            </div>

            <ul className={styles.reservationList}>
              {recentReservations.map((reservation) => (
                <li key={reservation.id} className={styles.reservationRow}>
                  <span className={styles.reservationDoctor}>{reservation.doctorName}</span>
                  <span className={styles.reservationTime}>
                    {reservation.currentDate} · {reservation.selectedTime}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={styles.section} aria-labelledby="mobile-services-heading">
          <div className={styles.sectionHeader}>
            <h2 id="mobile-services-heading" className={styles.sectionTitle}>
              주요 서비스
            </h2>
          </div>

          <div className={styles.actionList}>
            <button type="button" className={styles.actionRow} onClick={handleOpenChatbot}>
              <span className={styles.actionRowLeft}>
                <span className={styles.actionIconWrap}>
                  <ChatConsultIcon size={20} />
                </span>
                <span className={styles.actionText}>
                  <span className={styles.actionTitle}>AI 챗봇 자가진단</span>
                  <span className={styles.actionSub}>증상에 맞는 진료과와 가까운 병원 안내</span>
                </span>
              </span>
              <span className={styles.chevron}>
                <ChevronRightIcon />
              </span>
            </button>

            <button
              type="button"
              className={styles.actionRow}
              onClick={() => navigate(ROUTES.MY_PAGE)}
            >
              <span className={styles.actionRowLeft}>
                <span className={styles.actionIconWrap}>
                  <UserIcon size={20} />
                </span>
                <span className={styles.actionText}>
                  <span className={styles.actionTitle}>내 예약 내역 및 계정</span>
                  <span className={styles.actionSub}>
                    {userName ? `${userName}님의 예약 현황 확인` : '로그인 후 예약 내역 조회'}
                  </span>
                </span>
              </span>
              <span className={styles.chevron}>
                <ChevronRightIcon />
              </span>
            </button>

            <button
              type="button"
              className={styles.actionRow}
              onClick={() =>
                navigate(isEnterprise ? ROUTES.ENTERPRISE_MAIN : ROUTES.ENTERPRISE_LOGIN)
              }
            >
              <span className={styles.actionRowLeft}>
                <span className={styles.actionIconWrap}>
                  <ClipboardIcon size={20} />
                </span>
                <span className={styles.actionText}>
                  <span className={styles.actionTitle}>병원(기업) 예약 관리</span>
                  <span className={styles.actionSub}>제휴 병원 전용 환자 예약 확인</span>
                </span>
              </span>
              <span className={styles.chevron}>
                <ChevronRightIcon />
              </span>
            </button>
          </div>
        </section>
      </div>
    </MobileAppShell>
  );
}

export default MobileHomeView;
