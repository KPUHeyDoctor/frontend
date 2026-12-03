import { useEffect, useState } from 'react';
import right01 from '../img/right01.png';
import right from '../img/right.png';
import left from '../img/left.png';
import lefttext from '../img/lefttext.png';
import heygif from '../img/heydoctor.gif';
import styles from './Info.module.css';

const SLIDE_COUNT = 2;
const AUTOPLAY_INTERVAL_MS = 3500;

/**
 * Lightweight, zero-dependency accessible hero carousel (replaces vulnerable swiper@9).
 */
function Info() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDE_COUNT);
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isPaused]);

  const handleSelectSlide = (index) => {
    setActiveIndex(index);
    setIsPaused(true);
  };

  return (
    <section
      className={styles.info}
      aria-roledescription="carousel"
      aria-label="HeyDoctor 서비스 소개"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className={styles.track}
        style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
      >
        <div
          className={styles.slide}
          role="group"
          aria-roledescription="slide"
          aria-label="1 / 2"
          aria-hidden={activeIndex !== 0}
        >
          <div className={styles.swiper_001}>
            <div className={styles.left01}>
              <div className={styles.updownWrapper}>
                <div className={styles.up}>
                  <div>
                    <img src={heygif} alt="HeyDoctor" className={styles.heytext01} />
                  </div>
                  <div className={styles.subtext01}>에서</div>
                </div>
                <div className={styles.down}>
                  <img src={lefttext} alt="서비스 소개" className={styles.lefttext} />
                </div>
              </div>
              <img src={right01} alt="안내 이미지" className={styles.right01} />
            </div>
          </div>
        </div>

        <div
          className={styles.slide}
          role="group"
          aria-roledescription="slide"
          aria-label="2 / 2"
          aria-hidden={activeIndex !== 1}
        >
          <div className={styles.swiper_002}>
            <img src={left} alt="안내 이미지" className={styles.left} />
            <div className={styles.rightside}>
              <div className={styles.one}>
                <div>
                  <img src={heygif} alt="HeyDoctor" className={styles.heytext} />
                </div>
                <div className={styles.subtext}>에서</div>
              </div>

              <div className={styles.two}>
                <img src={right} alt="서비스 설명" className={styles.right} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.pagination} role="tablist" aria-label="배너 슬라이드 선택">
        {[0, 1].map((index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={activeIndex === index}
            aria-label={`${index + 1}번 배너 보기`}
            className={`${styles.dot} ${activeIndex === index ? styles.dotActive : ''}`}
            onClick={() => handleSelectSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}

export default Info;
