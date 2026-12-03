import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RESERVATION_TIME_GROUPS } from '../../config/constants';
import { ROUTES } from '../../config/routes';
import { Reservation } from '../../domain/Reservation';
import { reservationService, sessionManager } from '../../services';
import MobileAppShell from './MobileAppShell';
import styles from './MobileReservation.module.css';

/**
 * Mobile step 2 reservation view: picking an appointment time slot with
 * a sticky bottom confirmation bar.
 */
function MobileTimeSelectView() {
  const navigate = useNavigate();
  const location = useLocation();
  const doctorData = location.state?.doctorData ?? null;
  const [selectedTime, setSelectedTime] = useState('');
  const userName = sessionManager.getUserName();

  const handleTimeClick = (time) => {
    if (!Reservation.isBookableTime(time)) {
      return;
    }
    setSelectedTime(time);
  };

  const handleReservation = () => {
    if (!doctorData || !Reservation.isBookableTime(selectedTime)) {
      return;
    }

    const reservation = new Reservation({
      doctorName: doctorData.doctorName,
      selectedTime,
      username: userName,
    });

    alert(reservation.buildConfirmationMessage());
    reservationService.saveLocalReservation(reservation);
    setSelectedTime('');
    navigate(ROUTES.MY_PAGE);
  };

  return (
    <MobileAppShell title="예약 시간 선택" showBack>
      <div className={styles.container}>
        <div className={styles.stepTrack} aria-label="예약 단계">
          <div className={styles.stepItem}>
            <span className={styles.stepNumber}>1</span>
            <span>의료진 선택</span>
          </div>
          <div className={`${styles.stepItem} ${styles.stepItemActive}`}>
            <span className={styles.stepNumber}>2</span>
            <span>시간 선택</span>
          </div>
        </div>

        {!doctorData ? (
          <section className={styles.emptyCard}>
            <h2 className={styles.emptyTitle}>선택된 의사 정보가 없습니다.</h2>
            <p className={styles.emptySub}>
              병원 지도에서 병원과 의료진을 먼저 선택해 주세요.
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
          <>
            <section className={styles.summaryBox}>
              <h2 className={styles.hospitalTitle}>{doctorData.selectedName}</h2>
              <p className={styles.summarySub}>
                담당 의료진: {doctorData.doctorName}
                {doctorData.doctorMedical ? ` · ${doctorData.doctorMedical}` : ''}
              </p>
            </section>

            {RESERVATION_TIME_GROUPS.map((group) => (
              <section key={group.id} className={styles.groupSection}>
                <div className={styles.groupHeader}>
                  <h3 className={styles.groupTitle}>{group.label}</h3>
                  <span className={styles.groupHint}>
                    {group.bookable ? '예약 가능' : '마감'}
                  </span>
                </div>

                <ul className={styles.slotGrid}>
                  {group.slots.map((time) => {
                    const isDisabled = !group.bookable;
                    const isSelected = selectedTime === time;

                    return (
                      <li key={time}>
                        <button
                          type="button"
                          disabled={isDisabled}
                          aria-pressed={isSelected}
                          onClick={() => handleTimeClick(time)}
                          className={`${styles.slotButton} ${
                            isSelected ? styles.slotButtonSelected : ''
                          } ${isDisabled ? styles.slotButtonDisabled : ''}`}
                        >
                          {time}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>

      {doctorData && (
        <div className={styles.ctaBar}>
          <button
            type="button"
            className={styles.primaryCta}
            disabled={!selectedTime}
            onClick={handleReservation}
          >
            {selectedTime ? `${selectedTime} 예약 확정하기` : '예약 시간을 선택해 주세요'}
          </button>
        </div>
      )}
    </MobileAppShell>
  );
}

export default MobileTimeSelectView;
