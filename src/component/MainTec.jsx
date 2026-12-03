import { ENV } from '../config/env';
import { UrlValidator } from '../core/UrlValidator';
import tec1 from '../img/tec1.png';
import tec2 from '../img/tec2.png';
import tec3 from '../img/tec3.png';
import styles from './MainTec.module.css';

function MainTec() {
  const handleOpenChatbot = () => {
    UrlValidator.openExternal(ENV.KAKAO_CHAT_URL);
  };

  const handleScrollToMap = () => {
    window.scroll({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div className={styles.tec}>
      <div className={styles.tec1}>
        <img src={tec1} alt="챗봇 바로가기" />
        <button type="button" className={styles.tec1_1} onClick={handleOpenChatbot}>
          바로가기
        </button>
      </div>

      <div className={styles.tec2}>
        <img src={tec2} alt="서비스 안내" />
        <button type="button" className={styles.tec2_1}>
          바로가기
        </button>
      </div>

      <div className={styles.tec3}>
        <img src={tec3} alt="주변 병원 찾기" />
        <button type="button" className={styles.tec3_1} onClick={handleScrollToMap}>
          바로가기
        </button>
      </div>
    </div>
  );
}

export default MainTec;
