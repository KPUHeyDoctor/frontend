import { useEffect, useState } from 'react';
import { reservationService, sessionManager } from '../services';
import styles from './EnterMain.module.css';

function EnterMain() {
  const [dataList, setDataList] = useState([]);
  const enterpriseName = sessionManager.getEnterpriseName();

  useEffect(() => {
    if (!enterpriseName) {
      return undefined;
    }

    const controller = new AbortController();

    reservationService
      .fetchEnterpriseHistory(enterpriseName, { signal: controller.signal })
      .then((records) => {
        setDataList(records);
      })
      .catch((error) => {
        if (error?.code !== 'REQUEST_CANCELED') {
          setDataList([]);
        }
      });

    return () => {
      controller.abort();
    };
  }, [enterpriseName]);

  return (
    <div className={styles.enterdiv}>
      {dataList.length > 0 && (
        <div>
          <h1>{enterpriseName} 예약내역</h1>
          <ul>
            {dataList.map((data, index) => (
              <li
                key={`${data.username}-${data.doctorname}-${data.historyTime}-${index}`}
                className={styles.enterlist}
              >
                <p>예약환자: {data.username}</p>
                <p>의사: {data.doctorname}</p>
                <p>예약 시간: {data.historyTime}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default EnterMain;
