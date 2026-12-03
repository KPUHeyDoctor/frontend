import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import doc01 from '../../img/doctorF.png';
import doc02 from '../../img/doctorM.png';
import MobileAppShell from './MobileAppShell';
import { ChevronRightIcon } from './MobileIcons';
import styles from './MobileReservation.module.css';

/**
 * Mobile step 1 reservation view: selecting a doctor for the chosen hospital.
 * Preserves the exact location.state contract used by Desktop DoctorModal.
 */
function MobileDoctorSelectView() {
  const navigate = useNavigate();
  const location = useLocation();
  const rawDoctorData = location.state?.doctorData;
  const doctorList = Array.isArray(rawDoctorData) ? rawDoctorData : [];
  const selectedName = location.state?.selectedName ?? rawDoctorData?.selectedName ?? '';

  const handleSelectDoctor = (doctor) => {
    navigate(ROUTES.TIME_MODAL, {
      state: { doctorData: { ...doctor, selectedName } },
    });
  };

  return (
    <MobileAppShell title="의료진 선택" showBack backTo={ROUTES.MAP}>
      <div className={styles.container}>
        <div className={styles.stepTrack} aria-label="예약 단계">
          <div className={`${styles.stepItem} ${styles.stepItemActive}`}>
            <span className={styles.stepNumber}>1</span>
            <span>의료진 선택</span>
          </div>
          <div className={styles.stepItem}>
            <span className={styles.stepNumber}>2</span>
            <span>시간 선택</span>
          </div>
        </div>

        {selectedName && (
          <section className={styles.summaryBox}>
            <h2 className={styles.hospitalTitle}>{selectedName}</h2>
            <p className={styles.summarySub}>진료를 원하시는 의료진을 선택해 주세요.</p>
          </section>
        )}

        {doctorList.length === 0 ? (
          <section className={styles.emptyCard}>
            <h2 className={styles.emptyTitle}>선택 가능한 의료진 정보가 없습니다.</h2>
            <p className={styles.emptySub}>
              주변 병원 지도에서 병원을 다시 선택해 예약을 진행해 주세요.
            </p>
            <button
              type="button"
              className={styles.primaryCta}
              onClick={() => navigate(ROUTES.MAP)}
            >
              병원 지도로 이동
            </button>
          </section>
        ) : (
          <div className={styles.doctorList}>
            {doctorList.map((doctor, index) => (
              <button
                key={`${doctor.doctorName}-${doctor.doctorMedical}-${index}`}
                type="button"
                className={styles.doctorCard}
                onClick={() => handleSelectDoctor(doctor)}
              >
                <img
                  src={index % 2 === 0 ? doc01 : doc02}
                  alt={`${doctor.doctorName} 의료진`}
                  className={styles.doctorAvatar}
                />
                <div className={styles.doctorMeta}>
                  <h3 className={styles.doctorName}>{doctor.doctorName}</h3>
                  <p className={styles.doctorDetail}>진료과: {doctor.doctorMedical}</p>
                  <p className={styles.doctorDetail}>전문분야: {doctor.doctorField}</p>
                  <p className={styles.doctorDetail}>휴진: {doctor.doctorTime}</p>
                </div>
                <span className={styles.chevron}>
                  <ChevronRightIcon />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </MobileAppShell>
  );
}

export default MobileDoctorSelectView;
