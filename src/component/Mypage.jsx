import { useEffect, useState } from 'react';
import { reservationService, sessionManager } from '../services';
import mypageImg from '../img/mypage.png';
import styles from './Mypage.module.css';

function Mypage() {
  const [reservations, setReservations] = useState([]);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const storedUserName = sessionManager.getUserName();
    if (storedUserName) {
      setUserName(storedUserName);
    }
  }, []);

  useEffect(() => {
    setReservations(reservationService.getUserReservations(userName));
  }, [userName]);

  return (
    <div className={styles.bg}>
      <div className={styles.mypage}>
        <img src={mypageImg} alt="마이페이지" />
      </div>
      {userName && (
        <>
          <h2 className={styles.userName}>{userName}님의 예약 내역</h2>
          <div className={styles.list}>
            <ul className={styles.list}>
              {reservations.map((reservation) => (
                <li key={reservation.id} className={styles.reservationItem}>
                  {reservation.currentDate} {reservation.selectedTime} {reservation.doctorName}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export default Mypage;
