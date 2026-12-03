import { useLocation } from 'react-router-dom';
import doc01 from '../img/doc01.png';
import doc02 from '../img/doc02.png';
import styles from './Reserdoc.module.css';

function Reserdoc() {
  const location = useLocation();
  const hospitalInfo = location.state?.hospitalInfo;
  const selectedDoctor = Array.isArray(hospitalInfo) && hospitalInfo.length > 0
    ? hospitalInfo[0]
    : null;
  const enterpriseName = selectedDoctor?.BIZPLC_NM ?? '';

  const doctorCards = [
    { id: 'doc01', className: styles.doc01, image: doc01, alt: '의사1' },
    { id: 'doc02', className: styles.doc02, image: doc02, alt: '의사2' },
  ];

  return (
    <div className={styles.bg}>
      <h2 className={styles.hosname}>{enterpriseName}</h2>
      <div className={styles.container}>
        <div className={styles.doctor}>
          {doctorCards.map((card) => (
            <button key={card.id} type="button" className={card.className}>
              <img src={card.image} alt={card.alt} />
              {selectedDoctor && (
                <div className={styles.doctorInfo}>
                  <h3>{selectedDoctor.doctorName}</h3>
                  <p>진료과: {selectedDoctor.doctorMedical}</p>
                  <p>학력: {selectedDoctor.doctorField}</p>
                  <p>휴진: {selectedDoctor.doctorTime}</p>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Reserdoc;
