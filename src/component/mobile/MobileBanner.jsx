import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BANNER_SLOTS,
  MOBILE_BOTTOM_BANNERS,
  MOBILE_TOP_BANNERS,
} from '../../config/banners';
import { UrlValidator } from '../../core/UrlValidator';
import { ChevronRightIcon } from './MobileIcons';
import styles from './MobileBanner.module.css';

const ROTATION_INTERVAL_MS = 6000;

/**
 * Dedicated top and bottom banner slot for the Mobile App Shell.
 * Configured via `src/config/banners.js` and exposes `data-banner-slot`
 * for App Store / Google Play WebView native banner or AdMob integration.
 */
function MobileBanner({ position = 'top', items }) {
  const navigate = useNavigate();
  const isTop = position === 'top';
  const bannerList =
    Array.isArray(items) && items.length > 0
      ? items
      : isTop
      ? MOBILE_TOP_BANNERS
      : MOBILE_BOTTOM_BANNERS;

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (bannerList.length <= 1) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % bannerList.length);
    }, ROTATION_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [bannerList.length]);

  const current = bannerList[activeIndex % bannerList.length];
  if (!current) {
    return null;
  }

  const slotId = isTop ? BANNER_SLOTS.TOP : BANNER_SLOTS.BOTTOM;

  const toneClass = isTop
    ? current.tone === 'teal'
      ? styles.toneTeal
      : styles.tonePrimary
    : '';

  const handleClick = () => {
    if (current.actionType === 'external') {
      UrlValidator.openExternal(current.target);
      return;
    }

    if (current.target) {
      navigate(current.target);
    }
  };

  return (
    <aside
      aria-label={isTop ? '상단 안내 배너' : '하단 안내 배너'}
      data-banner-position={position}
      data-banner-slot={slotId}
    >
      <button
        type="button"
        className={`${styles.banner} ${isTop ? styles.top : styles.bottom} ${toneClass}`}
        onClick={handleClick}
      >
        <div className={styles.content}>
          <p className={styles.title}>{current.title}</p>
          {current.description && <p className={styles.description}>{current.description}</p>}
        </div>
        <span className={styles.action}>
          {current.actionLabel}
          <ChevronRightIcon size={16} />
        </span>
      </button>
    </aside>
  );
}

export default MobileBanner;
