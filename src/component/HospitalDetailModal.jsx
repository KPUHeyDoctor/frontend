import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { reservationService } from '../services';
import modallocation from '../img/modallocation.png';
import modalphone from '../img/modalphone.png';
import styles from './KakaoMap.module.css';

/**
 * Top-level hospital detail modal (extracted out of KakaoMap to avoid remounting on render).
 */
function HospitalDetailModal({ hospital, onClose, allowReservation = false }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!hospital) {
    return null;
  }

  const handleReserveClick = async () => {
    if (!hospital.name || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const doctorData = await reservationService.fetchDoctorsByEnterprise(hospital.name);
      navigate(ROUTES.DOCTOR_MODAL, {
        state: { doctorData, selectedName: hospital.name },
      });
    } catch (error) {
      alert(error?.message || '의사 정보를 불러오지 못했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modal} role="dialog" aria-modal="true" aria-label={hospital.name}>
      <div className={styles.modalcontent}>
        <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
          X
        </button>

        <span className={styles.modalname}>
          <h1>{hospital.name}</h1>
        </span>

        <span className={styles.modaladdr}>
          <img src={modallocation} alt="주소" className={styles.modal2} />
          <p>{hospital.address}</p>
        </span>

        <span className={styles.modalphone}>
          <img src={modalphone} alt="전화번호" className={styles.modal3} />
          <p>{hospital.phone}</p>
        </span>

        {allowReservation && (
          <button
            type="button"
            className={styles.reserbtn}
            onClick={handleReserveClick}
            disabled={isSubmitting}
          >
            {isSubmitting ? '불러오는 중...' : '예약하기'}
          </button>
        )}
      </div>
    </div>
  );
}

export default HospitalDetailModal;
