import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { BANNER_SLOTS } from './config/banners';
import { ROUTES } from './config/routes';
import { DeviceDetector, VIEW_OVERRIDE_STORAGE_KEY } from './core/DeviceDetector';
import ResponsiveView from './component/adaptive/ResponsiveView';
import MobileAppShell from './component/mobile/MobileAppShell';
import MobileDoctorSelectView from './component/mobile/MobileDoctorSelectView';
import MobileHomeView from './component/mobile/MobileHomeView';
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
