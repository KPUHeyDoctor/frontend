export const MOBILE_BREAKPOINT_PX = 768;
export const MOBILE_MEDIA_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX}px)`;
export const VIEW_OVERRIDE_STORAGE_KEY = 'heydoctor_view_mode';

/**
 * OOP platform & viewport detector for Adaptive UI switching between
 * Desktop Web and Mobile App (iOS App Store / Google Play WebView / Mobile Web).
 */
export class DeviceDetector {
  static getExplicitViewOverride(search = '', storage = null) {
    if (search && typeof search === 'string') {
      try {
        const params = new URLSearchParams(search);
        const view = params.get('view')?.toLowerCase();
        if (view === 'auto') {
          storage?.removeItem?.(VIEW_OVERRIDE_STORAGE_KEY);
          return null;
        }
        if (view === 'mobile' || view === 'desktop') {
          storage?.setItem?.(VIEW_OVERRIDE_STORAGE_KEY, view);
          return view;
        }
      } catch {
        // Ignore malformed query string or storage access restrictions
      }
    }

    try {
      const stored = storage?.getItem?.(VIEW_OVERRIDE_STORAGE_KEY)?.toLowerCase();
      if (stored === 'mobile' || stored === 'desktop') {
        return stored;
      }
    } catch {
      return null;
    }

    return null;
  }

  static isNativeAppEnvironment(win = typeof window !== 'undefined' ? window : undefined) {
    if (!win) {
      return false;
    }

    const hasNativeBridge = Boolean(
      win.Capacitor ||
        win.ReactNativeWebView ||
        win.AndroidBridge ||
        win.webkit?.messageHandlers?.heydoctor
    );

    if (hasNativeBridge) {
      return true;
    }

    const ua = win.navigator?.userAgent || '';
    if (/HeyDoctorApp/i.test(ua)) {
      return true;
    }

    if (win.navigator?.standalone === true) {
      return true;
    }

    if (typeof win.matchMedia === 'function') {
      try {
        if (win.matchMedia('(display-mode: standalone)').matches) {
          return true;
        }
      } catch {
        // Ignore unsupported media query in non-browser test runners
      }
    }

    return false;
  }

  static isMobileViewport(win = typeof window !== 'undefined' ? window : undefined) {
    if (!win) {
      return false;
    }

    if (typeof win.matchMedia === 'function') {
      try {
        return win.matchMedia(MOBILE_MEDIA_QUERY).matches;
      } catch {
        // Fallback to innerWidth check below
      }
    }

    return typeof win.innerWidth === 'number' && win.innerWidth <= MOBILE_BREAKPOINT_PX;
  }

  static detect(win = typeof window !== 'undefined' ? window : undefined) {
    if (!win) {
      return {
        isMobile: false,
        isNativeApp: false,
        viewMode: 'desktop',
      };
    }

    let storage = null;
    try {
      storage = win.sessionStorage || null;
    } catch {
      storage = null;
    }

    const override = DeviceDetector.getExplicitViewOverride(
      win.location?.search || '',
      storage
    );
    const isNativeApp = DeviceDetector.isNativeAppEnvironment(win);

    if (override === 'desktop') {
      return { isMobile: false, isNativeApp, viewMode: 'desktop' };
    }

    if (override === 'mobile') {
      return { isMobile: true, isNativeApp, viewMode: 'mobile' };
    }

    const isMobile = isNativeApp || DeviceDetector.isMobileViewport(win);
    return {
      isMobile,
      isNativeApp,
      viewMode: isMobile ? 'mobile' : 'desktop',
    };
  }
}
