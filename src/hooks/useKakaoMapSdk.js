import { useCallback, useEffect, useState } from 'react';
import { ENV } from '../config/env';

const KAKAO_SDK_BASE_URL = 'https://dapi.kakao.com/v2/maps/sdk.js';
const DYNAMIC_SCRIPT_ID = 'heydoctor-kakao-maps-sdk';
const SDK_LOAD_TIMEOUT_MS = 10000;
const PLACEHOLDER_KEY_PATTERNS = [/^your_/i, /^replace_with_/i, /^%REACT_APP_/i];

function isKakaoMapsReady() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.kakao?.maps?.Map &&
      window.kakao?.maps?.LatLng
  );
}

function isValidAppKey(appKey) {
  if (!appKey || typeof appKey !== 'string') {
    return false;
  }
  const trimmed = appKey.trim();
  if (!trimmed || PLACEHOLDER_KEY_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return false;
  }
  return /^[a-zA-Z0-9]+$/.test(trimmed);
}

function buildDomainErrorMessage() {
  const origin = typeof window !== 'undefined' ? window.location?.origin || '' : '';
  if (origin) {
    return `카카오맵을 불러오지 못했습니다. 카카오 개발자 콘솔(플랫폼 > Web > 사이트 도메인)에 현재 주소(${origin})가 등록되어 있는지와 네트워크 상태를 확인해 주세요.`;
  }
  return '카카오맵을 불러오지 못했습니다. API 키와 네트워크 상태를 확인해 주세요.';
}

/**
 * Ensures the Kakao Maps JavaScript SDK (loaded with `autoload=false`) is fully
 * initialized before mounting `<Map>`, and surfaces actionable errors instead of
 * leaving a blank canvas when the API key or Web Platform domain is invalid.
 */
export function useKakaoMapSdk(appKeyOverride) {
  const appKey = (appKeyOverride ?? ENV.KAKAO_MAP_APP_KEY ?? '').trim();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(() => ({
    status: isKakaoMapsReady() ? 'ready' : 'loading',
    errorMessage: '',
  }));

  const retry = useCallback(() => {
    setState({
      status: isKakaoMapsReady() ? 'ready' : 'loading',
      errorMessage: '',
    });
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;
    let timeoutId = null;
    let attachedScript = null;
    let onScriptLoad = null;
    let onScriptError = null;

    const clearPendingTimeout = () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const fail = (message) => {
      clearPendingTimeout();
      if (!isMounted) {
        return;
      }
      setState({ status: 'error', errorMessage: message });
    };

    const succeed = () => {
      clearPendingTimeout();
      if (!isMounted) {
        return;
      }
      setState({ status: 'ready', errorMessage: '' });
    };

    const finalizeKakaoMaps = () => {
      if (isKakaoMapsReady()) {
        succeed();
        return;
      }

      if (typeof window?.kakao?.maps?.load !== 'function') {
        fail(buildDomainErrorMessage());
        return;
      }

      clearPendingTimeout();
      timeoutId = setTimeout(() => {
        fail(buildDomainErrorMessage());
      }, SDK_LOAD_TIMEOUT_MS);

      try {
        window.kakao.maps.load(() => {
          if (isKakaoMapsReady()) {
            succeed();
          } else {
            fail(buildDomainErrorMessage());
          }
        });
      } catch (_error) {
        fail(buildDomainErrorMessage());
      }
    };

    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    if (isKakaoMapsReady() || typeof window.kakao?.maps?.load === 'function') {
      finalizeKakaoMaps();
      return () => {
        isMounted = false;
        clearPendingTimeout();
      };
    }

    if (!isValidAppKey(appKey)) {
      fail(
        '카카오맵 API 키(REACT_APP_KAKAO_MAP_APP_KEY)가 설정되지 않았습니다. .env.local 설정 후 개발 서버를 재시작해 주세요.'
      );
      return () => {
        isMounted = false;
      };
    }

    const existingScript = document.querySelector(
      'script[src*="dapi.kakao.com/v2/maps/sdk.js"]'
    );

    if (
      attempt === 0 &&
      existingScript &&
      !existingScript.async &&
      document.readyState !== 'loading'
    ) {
      fail(buildDomainErrorMessage());
      return () => {
        isMounted = false;
      };
    }

    let scriptToWatch = existingScript;
    if (!scriptToWatch || attempt > 0) {
      const oldDynamic = document.getElementById(DYNAMIC_SCRIPT_ID);
      if (oldDynamic) {
        oldDynamic.remove();
      }

      const nextScript = document.createElement('script');
      nextScript.id = DYNAMIC_SCRIPT_ID;
      nextScript.src = `${KAKAO_SDK_BASE_URL}?appkey=${encodeURIComponent(
        appKey
      )}&autoload=false`;
      nextScript.async = true;
      document.head.appendChild(nextScript);
      scriptToWatch = nextScript;
    }

    attachedScript = scriptToWatch;
    onScriptLoad = () => {
      finalizeKakaoMaps();
    };
    onScriptError = () => {
      if (attachedScript?.id === DYNAMIC_SCRIPT_ID) {
        attachedScript.remove();
      }
      fail(buildDomainErrorMessage());
    };

    timeoutId = setTimeout(() => {
      fail(buildDomainErrorMessage());
    }, SDK_LOAD_TIMEOUT_MS);

    attachedScript.addEventListener('load', onScriptLoad);
    attachedScript.addEventListener('error', onScriptError);

    return () => {
      isMounted = false;
      clearPendingTimeout();
      if (attachedScript && onScriptLoad) {
        attachedScript.removeEventListener('load', onScriptLoad);
      }
      if (attachedScript && onScriptError) {
        attachedScript.removeEventListener('error', onScriptError);
      }
    };
  }, [appKey, attempt]);

  return {
    status: state.status,
    isReady: state.status === 'ready',
    isLoading: state.status === 'loading',
    errorMessage: state.errorMessage,
    retry,
  };
}
