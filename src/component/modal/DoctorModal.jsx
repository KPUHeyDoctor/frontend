import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/routes';
import doc01 from '../../img/doctorF.png';
import doc02 from '../../img/doctorM.png';
import styles from '../Reserdoc.module.css';

function DoctorModal() {
  const navigate = useNavigate();
  const location = useLocation();
  const rawDoctorData = location.state?.doctorData;
  const doctorList = Array.isArray(rawDoctorData) ? rawDoctorData : [];
  const selectedName = location.state?.selectedName ?? rawDoctorData?.selectedName ?? '';

  const handleReservation = (doctor) => {
    navigate(ROUTES.TIME_MODAL, {
      state: { doctorData: { ...doctor, selectedName } },
    });
  };

  return (
    <div className={styles.bg}>
      <h2 className={styles.hosname}>{selectedName}</h2>
      <div className={styles.container}>
        <div className={styles.doctor}>
          {doctorList.map((doctor, index) => (
            <button
              key={`${doctor.doctorName}-${index}`}
              type="button"
              onClick={() => handleReservation(doctor)}
            >
              <img src={index === 0 ? doc01 : doc02} alt={`의사${index + 1}`} />
              <div className={styles.doctorInfo}>
                <h3>{doctor.doctorName}</h3>
                <p>전문분야: {doctor.doctorField}</p>
                <p>진료과: {doctor.doctorMedical}</p>
                <p>휴진: {doctor.doctorTime}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DoctorModal;
