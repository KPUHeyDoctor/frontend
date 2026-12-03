import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import { authService, reservationService, sessionManager } from '../../services';
import MobileAppShell from './MobileAppShell';
import styles from './MobileMyPageView.module.css';

/**
 * Mobile-dedicated MyPage showing user account state, reservation list,
 * or direct login/join shortcuts when unauthenticated.
 */
function MobileMyPageView() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    const storedUserName = sessionManager.getUserName();
    setUserName(storedUserName);
    if (storedUserName) {
      setReservations(reservationService.getUserReservations(storedUserName));
    } else {
      setReservations([]);
    }
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUserName('');
    setReservations([]);
    navigate(ROUTES.HOME, { replace: true });
  };

  return (
    <MobileAppShell title="마이페이지">
      <div className={styles.container}>
        {!userName ? (
          <section className={styles.authBox}>
            <h2 className={styles.profileName}>로그인하고 예약 내역을 관리하세요</h2>
            <p className={styles.profileSub}>
              병원 예약 현황과 진료 기록을 한곳에서 확인할 수 있습니다.
            </p>
            <Link to={ROUTES.MEMBER_LOGIN} className={styles.primaryBtn}>
              일반 회원 로그인
            </Link>
            <Link to={ROUTES.CHOOSE_JOIN} className={styles.secondaryBtn}>
              회원가입
            </Link>
            <Link to={ROUTES.ENTERPRISE_LOGIN} className={styles.textLink}>
              병원(기업) 회원 로그인
            </Link>
          </section>
        ) : (
          <>
            <section className={styles.profileCard}>
              <div className={styles.profileText}>
                <h2 className={styles.profileName}>{userName}님</h2>
                <p className={styles.profileSub}>
                  예약 내역 {reservations.length}건
                </p>
              </div>
              <button type="button" className={styles.outlineBtn} onClick={handleLogout}>
                로그아웃
              </button>
            </section>

            <h3 className={styles.sectionTitle}>나의 병원 예약 내역</h3>

            {reservations.length === 0 ? (
              <section className={styles.authBox}>
                <p className={styles.profileSub}>아직 등록된 예약 내역이 없습니다.</p>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => navigate(ROUTES.MAP)}
                >
                  주변 병원 찾으러 가기
                </button>
              </section>
            ) : (
              <ul className={styles.list}>
                {reservations.map((reservation) => (
                  <li key={reservation.id} className={styles.itemCard}>
                    <p className={styles.itemTitle}>{reservation.doctorName}</p>
                    <p className={styles.itemMeta}>
                      예약 일시: {reservation.currentDate} {reservation.selectedTime}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </MobileAppShell>
  );
}

export default MobileMyPageView;
