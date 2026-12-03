import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { RESERVATION_TIME_GROUPS } from '../../config/constants';
import { Reservation } from '../../domain/Reservation';
import { reservationService, sessionManager } from '../../services';
import styles from '../Resertime.module.css';

function TimeModal() {
  const location = useLocation();
  const doctorData = location.state?.doctorData ?? null;
  const [selectedTime, setSelectedTime] = useState('');
  const userName = sessionManager.getUserName();

  if (!doctorData) {
    return (
      <div className={styles.bg}>
        <div className={styles.container}>
          <h3>선택된 의사 정보가 없습니다.</h3>
        </div>
      </div>
    );
  }

  const handleTimeClick = (time) => {
    if (!Reservation.isBookableTime(time)) {
      return;
    }
    setSelectedTime(time);
  };

  const handleReservation = () => {
    if (!Reservation.isBookableTime(selectedTime)) {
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
  };

  return (
    <div className={styles.bg}>
      <h2 className={styles.hosname}>{doctorData.selectedName}</h2>
      <div className={styles.container}>
        <div className={styles.doctor}>
          <h3>예약 가능한 시간</h3>
          <div className={styles.ull}>
            {RESERVATION_TIME_GROUPS.map((group) => (
              <section key={group.id} className={styles.timeSlotGroup}>
                <h4>{group.label}</h4>
                <ul className={styles.slotGrid}>
                  {group.slots.map((time) => {
                    const isDisabled = !group.bookable;
                    const isSelected = selectedTime === time;

                    return (
                      <li
                        key={time}
                        onClick={() => handleTimeClick(time)}
                        className={`${styles.timeSlot} ${
                          isSelected ? styles.selectedTime : ''
                        } ${isDisabled ? styles.disabledTimeSlot : ''}`}
                      >
                        {time}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {selectedTime && (
            <div className={styles.center}>
              <button type="button" className={styles.buton} onClick={handleReservation}>
                예약하기
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TimeModal;
