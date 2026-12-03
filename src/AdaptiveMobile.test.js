import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BANNER_SLOTS } from './config/banners';
import { HOSPITAL_CATEGORY_LIST } from './config/constants';
import { ROUTES } from './config/routes';
import { DeviceDetector, VIEW_OVERRIDE_STORAGE_KEY } from './core/DeviceDetector';
import { Hospital } from './domain/Hospital';
import { useGeolocation } from './hooks/useGeolocation';
import { useKakaoMapSdk } from './hooks/useKakaoMapSdk';
import { hospitalService } from './services';
import ResponsiveView from './component/adaptive/ResponsiveView';
import MobileAppShell from './component/mobile/MobileAppShell';
import MobileDoctorSelectView from './component/mobile/MobileDoctorSelectView';
import MobileHomeView from './component/mobile/MobileHomeView';
import MobileMapView from './component/mobile/MobileMapView';
import MobileMyPageView from './component/mobile/MobileMyPageView';
import MobileTimeSelectView from './component/mobile/MobileTimeSelectView';

function createMockStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
}

function setViewportWidth(width) {
  window.innerWidth = width;
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: query.includes('max-width: 768px') ? width <= 768 : false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

describe('DeviceDetector', () => {
  test('switches cleanly between desktop and mobile viewports', () => {
    const desktopWin = {
      innerWidth: 1280,
      location: { search: '' },
      navigator: { userAgent: 'Mozilla/5.0' },
      sessionStorage: createMockStorage(),
    };
    const mobileWin = {
      innerWidth: 390,
      location: { search: '' },
      navigator: { userAgent: 'Mozilla/5.0' },
      sessionStorage: createMockStorage(),
    };

    expect(DeviceDetector.detect(desktopWin)).toEqual({
      isMobile: false,
      isNativeApp: false,
      viewMode: 'desktop',
    });
    expect(DeviceDetector.detect(mobileWin)).toEqual({
      isMobile: true,
      isNativeApp: false,
      viewMode: 'mobile',
    });
  });

  test('detects native App Store / Play Store WebView containers regardless of width', () => {
    const capacitorWin = {
      innerWidth: 1024,
      Capacitor: {},
      location: { search: '' },
      navigator: { userAgent: 'Mozilla/5.0' },
      sessionStorage: createMockStorage(),
    };
    const uaWin = {
      innerWidth: 1024,
      location: { search: '' },
      navigator: { userAgent: 'Mozilla/5.0 HeyDoctorApp/1.0' },
      sessionStorage: createMockStorage(),
    };

    expect(DeviceDetector.detect(capacitorWin)).toEqual({
      isMobile: true,
      isNativeApp: true,
      viewMode: 'mobile',
    });
    expect(DeviceDetector.detect(uaWin)).toEqual({
      isMobile: true,
      isNativeApp: true,
      viewMode: 'mobile',
    });
  });

  test('persists explicit ?view=mobile override and resets on ?view=auto', () => {
    const storage = createMockStorage();
    const winWithOverride = {
      innerWidth: 1280,
      location: { search: '?view=mobile' },
      navigator: { userAgent: 'Mozilla/5.0' },
      sessionStorage: storage,
    };

    expect(DeviceDetector.detect(winWithOverride).viewMode).toBe('mobile');
    expect(storage.getItem(VIEW_OVERRIDE_STORAGE_KEY)).toBe('mobile');

    const followUpWin = {
      ...winWithOverride,
      location: { search: '' },
    };
    expect(DeviceDetector.detect(followUpWin).viewMode).toBe('mobile');

    const resetWin = {
      ...winWithOverride,
      location: { search: '?view=auto' },
    };
    expect(DeviceDetector.detect(resetWin).viewMode).toBe('desktop');
    expect(storage.getItem(VIEW_OVERRIDE_STORAGE_KEY)).toBeNull();
  });
});

describe('ResponsiveView & MobileAppShell', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  test('renders mobile view on 390px viewport and desktop view on 1280px viewport', () => {
    setViewportWidth(390);
    const { rerender } = render(
      <ResponsiveView
        mobile={<div data-testid="mobile-branch">mobile</div>}
        desktop={<div data-testid="desktop-branch">desktop</div>}
      />
    );
    expect(screen.getByTestId('mobile-branch')).toBeInTheDocument();
    expect(screen.queryByTestId('desktop-branch')).not.toBeInTheDocument();

    setViewportWidth(1280);
    rerender(
      <ResponsiveView
        mobile={<div data-testid="mobile-branch">mobile</div>}
        desktop={<div data-testid="desktop-branch">desktop</div>}
      />
    );
    fireEvent(window, new Event('resize'));
    expect(screen.getByTestId('desktop-branch')).toBeInTheDocument();
  });

  test('MobileAppShell renders top banner, bottom banner, and bottom navigation tabs', () => {
    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <MobileAppShell title="테스트 화면">
          <p>본문 영역</p>
        </MobileAppShell>
      </MemoryRouter>
    );

    const topBanner = screen.getByLabelText('상단 안내 배너');
    const bottomBanner = screen.getByLabelText('하단 안내 배너');

    expect(topBanner).toHaveAttribute('data-banner-position', 'top');
    expect(topBanner).toHaveAttribute('data-banner-slot', BANNER_SLOTS.TOP);
    expect(bottomBanner).toHaveAttribute('data-banner-position', 'bottom');
    expect(bottomBanner).toHaveAttribute('data-banner-slot', BANNER_SLOTS.BOTTOM);

    expect(screen.getByRole('navigation', { name: '모바일 하단 메뉴' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '홈' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '병원지도' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '챗봇상담' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '마이' })).toBeInTheDocument();
  });

  test('MobileHomeView exposes all 5 hospital categories and service shortcuts', () => {
    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <MobileHomeView />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: '전체병원' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '내과' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '이비인후과' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '소아과' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '정형외과' })).toBeInTheDocument();
    expect(screen.getByText('AI 챗봇 자가진단')).toBeInTheDocument();
  });

  test('Mobile reservation flow preserves doctor selection and evening time booking', () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: ROUTES.DOCTOR_MODAL,
            state: {
              selectedName: '시흥성모병원',
              doctorData: [
                {
                  doctorName: '김의사',
                  doctorField: '호흡기내과',
                  doctorMedical: '내과',
                  doctorTime: '일요일',
                },
              ],
            },
          },
        ]}
      >
        <Routes>
          <Route path={ROUTES.DOCTOR_MODAL} element={<MobileDoctorSelectView />} />
          <Route path={ROUTES.TIME_MODAL} element={<MobileTimeSelectView />} />
          <Route path={ROUTES.MY_PAGE} element={<MobileMyPageView />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('시흥성모병원')).toBeInTheDocument();
    fireEvent.click(screen.getByText('김의사'));

    expect(screen.getByText('예약 시간 선택')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '09:00' })).toBeDisabled();

    const eveningSlot = screen.getByRole('button', { name: '20:00' });
    expect(eveningSlot).not.toBeDisabled();
    fireEvent.click(eveningSlot);

    const confirmBtn = screen.getByRole('button', { name: '20:00 예약 확정하기' });
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('마이페이지')).toBeInTheDocument();
    alertSpy.mockRestore();
  });
});

function KakaoSdkProbe({ appKey }) {
  const sdk = useKakaoMapSdk(appKey);
  return (
    <div>
      <span data-testid="sdk-status">{sdk.status}</span>
      <span data-testid="sdk-error">{sdk.errorMessage}</span>
    </div>
  );
}

function GeolocationProbe() {
  const geo = useGeolocation();
  return (
    <div>
      <span data-testid="geo-loading">{String(geo.isLoading)}</span>
      <span data-testid="geo-has-location">{String(geo.hasLocation)}</span>
      <span data-testid="geo-lat">{geo.center.lat}</span>
      <span data-testid="geo-error">{geo.errorMessage || ''}</span>
      <button type="button" onClick={geo.refreshLocation}>
        retry-gps
      </button>
    </div>
  );
}

describe('Kakao Map SDK & GPS Geolocation', () => {
  const originalKakao = window.kakao;
  const originalGeolocation = navigator.geolocation;

  afterEach(() => {
    window.kakao = originalKakao;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
    document.querySelectorAll('#heydoctor-kakao-maps-sdk').forEach((node) => node.remove());
    jest.restoreAllMocks();
  });

  test('useKakaoMapSdk initializes autoload=false SDK via window.kakao.maps.load()', async () => {
    window.kakao = {
      maps: {
        load: jest.fn((callback) => {
          window.kakao.maps.Map = jest.fn();
          window.kakao.maps.LatLng = jest.fn();
          callback();
        }),
      },
    };

    render(<KakaoSdkProbe appKey="abc1234567890" />);

    await waitFor(() => {
      expect(screen.getByTestId('sdk-status')).toHaveTextContent('ready');
    });
    expect(window.kakao.maps.load).toHaveBeenCalledTimes(1);
  });

  test('useKakaoMapSdk reports actionable error when API key is missing', async () => {
    delete window.kakao;

    render(<KakaoSdkProbe appKey="" />);

    await waitFor(() => {
      expect(screen.getByTestId('sdk-status')).toHaveTextContent('error');
    });
    expect(screen.getByTestId('sdk-error')).toHaveTextContent('REACT_APP_KAKAO_MAP_APP_KEY');
  });

  test('useGeolocation falls back to standard accuracy on timeout and resolves coordinates', async () => {
    const getCurrentPosition = jest
      .fn()
      .mockImplementationOnce((_success, error) => {
        error({ code: 3, message: 'Timeout expired' });
      })
      .mockImplementationOnce((success) => {
        success({ coords: { latitude: 37.3402, longitude: 126.7335 } });
      });

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<GeolocationProbe />);

    await waitFor(() => {
      expect(screen.getByTestId('geo-loading')).toHaveTextContent('false');
    });
    expect(screen.getByTestId('geo-has-location')).toHaveTextContent('true');
    expect(screen.getByTestId('geo-lat')).toHaveTextContent('37.3402');
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(getCurrentPosition.mock.calls[0][2]).toEqual(
      expect.objectContaining({ enableHighAccuracy: true, timeout: 4000 })
    );
    expect(getCurrentPosition.mock.calls[1][2]).toEqual(
      expect.objectContaining({ enableHighAccuracy: false, timeout: 4000 })
    );
  });

  test('MobileMapView renders GPS button and actionable fallback UI when Kakao SDK is unavailable', async () => {
    delete window.kakao;
    jest.spyOn(hospitalService, 'fetchByCategory').mockResolvedValue([]);

    const getCurrentPosition = jest.fn((_success, error) => {
      error({ code: 1, message: 'User denied Geolocation' });
    });
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={[ROUTES.MAP]}>
          <MobileMapView categories={HOSPITAL_CATEGORY_LIST} initialCategory="all" />
        </MemoryRouter>
      );
    });

    expect(screen.getByRole('button', { name: '현재 위치로 이동' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /목록 보기/ })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('카카오맵을 표시할 수 없습니다');
    });
  });

  test('MobileMapView mounts StrictMode-safe KakaoMapCanvas and opens detail sheet on marker click', async () => {
    const markerListeners = new Map();
    const createdMarkers = [];
    const createdMapElements = [];

    window.kakao = {
      maps: {
        load: (cb) => cb(),
        LatLng: function LatLng(lat, lng) {
          this.lat = lat;
          this.lng = lng;
        },
        Size: function Size(width, height) {
          this.width = width;
          this.height = height;
        },
        MarkerImage: function MarkerImage(src, size) {
          this.src = src;
          this.size = size;
        },
        Map: function Map(el, opts) {
          createdMapElements.push(el);
          this.el = el;
          this.opts = opts;
          this.setDraggable = jest.fn();
          this.setZoomable = jest.fn();
          this.relayout = jest.fn();
          this.panTo = jest.fn();
        },
        Marker: function Marker(opts) {
          this.opts = opts;
          this.map = opts.map;
          this.setMap = jest.fn((nextMap) => {
            this.map = nextMap;
          });
          createdMarkers.push(this);
        },
        event: {
          addListener: jest.fn((target, eventName, handler) => {
            if (eventName === 'click') {
              markerListeners.set(target, handler);
            }
          }),
          removeListener: jest.fn((target, eventName) => {
            if (eventName === 'click') {
              markerListeners.delete(target);
            }
          }),
        },
      },
    };

    const sampleHospital = new Hospital({
      id: 6,
      name: '대원병원',
      lat: 37.3444172,
      lng: 126.7381937,
      businessHours: '09:00~22:00',
      address: '경기도 시흥시 중심상가4길 10',
      phone: '031-432-0345',
    });

    jest.spyOn(hospitalService, 'fetchByCategory').mockResolvedValue([sampleHospital]);
    jest.spyOn(hospitalService, 'fetchDetailByName').mockResolvedValue(sampleHospital);

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success) =>
          success({ coords: { latitude: 37.344, longitude: 126.738 } }),
      },
    });

    await act(async () => {
      render(
        <React.StrictMode>
          <MemoryRouter initialEntries={[ROUTES.MAP]}>
            <MobileMapView categories={HOSPITAL_CATEGORY_LIST} initialCategory="all" />
          </MemoryRouter>
        </React.StrictMode>
      );
    });

    const canvasHost = screen.getByTestId('kakao-map-canvas');
    expect(canvasHost.children).toHaveLength(1);
    expect(createdMapElements[0]).not.toBe(createdMapElements[createdMapElements.length - 1]);

    const activeHospitalMarker = createdMarkers.find(
      (marker) => marker.opts.title === '대원병원' && marker.map !== null
    );
    expect(activeHospitalMarker).toBeDefined();
    expect(activeHospitalMarker.opts.clickable).toBe(true);

    const clickHandler = markerListeners.get(activeHospitalMarker);
    expect(typeof clickHandler).toBe('function');

    await act(async () => {
      clickHandler();
    });

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: '대원병원' })).toBeInTheDocument();
    });
    expect(screen.getByText('경기도 시흥시 중심상가4길 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '이 병원 예약하기' })).toBeInTheDocument();
  });
});
