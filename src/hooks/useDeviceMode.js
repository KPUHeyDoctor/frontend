import { useEffect, useState } from 'react';
import { DeviceDetector, MOBILE_MEDIA_QUERY } from '../core/DeviceDetector';

/**
 * React hook returning the active Adaptive UI mode (`mobile` vs `desktop`)
 * and reacting cleanly to viewport resize / device orientation changes.
 */
export function useDeviceMode() {
  const [deviceState, setDeviceState] = useState(() => DeviceDetector.detect());

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const syncDeviceMode = () => {
      setDeviceState((prev) => {
        const next = DeviceDetector.detect(window);
        if (
          prev.isMobile === next.isMobile &&
          prev.isNativeApp === next.isNativeApp &&
          prev.viewMode === next.viewMode
        ) {
          return prev;
        }
        return next;
      });
    };

    syncDeviceMode();

    let mediaQueryList = null;
    if (typeof window.matchMedia === 'function') {
      try {
        mediaQueryList = window.matchMedia(MOBILE_MEDIA_QUERY);
        if (typeof mediaQueryList.addEventListener === 'function') {
          mediaQueryList.addEventListener('change', syncDeviceMode);
        } else if (typeof mediaQueryList.addListener === 'function') {
          mediaQueryList.addListener(syncDeviceMode);
        }
      } catch {
        mediaQueryList = null;
      }
    }

    window.addEventListener('resize', syncDeviceMode);
    window.addEventListener('orientationchange', syncDeviceMode);

    return () => {
      if (mediaQueryList) {
        if (typeof mediaQueryList.removeEventListener === 'function') {
          mediaQueryList.removeEventListener('change', syncDeviceMode);
        } else if (typeof mediaQueryList.removeListener === 'function') {
          mediaQueryList.removeListener(syncDeviceMode);
        }
      }
      window.removeEventListener('resize', syncDeviceMode);
      window.removeEventListener('orientationchange', syncDeviceMode);
    };
  }, []);

  return deviceState;
}
