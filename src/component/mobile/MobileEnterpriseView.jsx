import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import { reservationService, sessionManager } from '../../services';
import MobileAppShell from './MobileAppShell';
import styles from './MobileMyPageView.module.css';

/**
 * Mobile-dedicated Enterprise dashboard displaying hospital patient reservations.
 */
function MobileEnterpriseView() {
  const enterpriseName = sessionManager.getEnterpriseName();
  const [dataList, setDataList] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(enterpriseName));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!enterpriseName) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage('');

    reservationService
      .fetchEnterpriseHistory(enterpriseName, { signal: controller.signal })
      .then((records) => {
        setDataList(records);
      })
      .catch((error) => {
        if (error?.code !== 'REQUEST_CANCELED') {
          setDataList([]);
          setErrorMessage(error?.message || '예약 내역을 불러오지 못했습니다.');
        }
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [enterpriseName]);

  return (
    <MobileAppShell title="병원 예약 관리" mode="enterprise">
      <div className={styles.container}>
        {!enterpriseName ? (
          <section className={styles.authBox}>
            <h2 className={styles.profileName}>기업 회원 로그인이 필요합니다</h2>
            <p className={styles.profileSub}>
              제휴 병원 계정으로 로그인하면 환자 예약 현황을 확인할 수 있습니다.
            </p>
            <Link to={ROUTES.ENTERPRISE_LOGIN} className={styles.primaryBtn}>
              기업 회원 로그인
            </Link>
          </section>
        ) : (
          <>
            <section className={styles.profileCard}>
              <div className={styles.profileText}>
                <h2 className={styles.profileName}>{enterpriseName}</h2>
                <p className={styles.profileSub}>접수된 예약 {dataList.length}건</p>
              </div>
            </section>

            <h3 className={styles.sectionTitle}>환자 예약 목록</h3>

            {isLoading && <p className={styles.profileSub}>예약 내역을 불러오는 중입니다...</p>}
            {errorMessage && <p className={styles.profileSub}>{errorMessage}</p>}

            {!isLoading && !errorMessage && dataList.length === 0 && (
              <section className={styles.authBox}>
                <p className={styles.profileSub}>등록된 환자 예약이 없습니다.</p>
              </section>
            )}

            {!isLoading && dataList.length > 0 && (
              <ul className={styles.list}>
                {dataList.map((data, index) => (
                  <li
                    key={`${data.username}-${data.doctorname}-${data.historyTime}-${index}`}
                    className={styles.itemCard}
                  >
                    <p className={styles.itemTitle}>예약환자: {data.username}</p>
                    <p className={styles.itemMeta}>담당 의사: {data.doctorname}</p>
                    <p className={styles.itemMeta}>예약 시간: {data.historyTime}</p>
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

export default MobileEnterpriseView;
