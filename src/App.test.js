import { fireEvent, render, screen } from '@testing-library/react';
import { GeoLocation } from './domain/GeoLocation';
import { Hospital } from './domain/Hospital';
import { Reservation } from './domain/Reservation';
import { AuthValidator } from './domain/AuthValidator';
import { ApiClient } from './core/ApiClient';
import { SessionManager } from './core/SessionManager';
import { UrlValidator } from './core/UrlValidator';
import { AuthService } from './services/AuthService';
import { HospitalService } from './services/HospitalService';
import { ReservationService } from './services/ReservationService';
import Info from './component/Info';

function createMockStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
}

describe('GeoLocation', () => {
  test('computes Haversine distance accurately', () => {
    const a = new GeoLocation(37.450701, 126.570667);
    const b = new GeoLocation(37.450701, 126.570667);
    const c = new GeoLocation(37.5665, 126.978);

    expect(a.distanceKmTo(b)).toBeCloseTo(0, 5);
    expect(a.distanceKmTo(c)).toBeGreaterThan(30);
    expect(a.distanceKmTo(c)).toBeLessThan(45);
  });

  test('rejects null, empty, and out-of-range coordinates', () => {
    expect(new GeoLocation(null, null).isValid()).toBe(false);
    expect(new GeoLocation('', '126.7').isValid()).toBe(false);
    expect(new GeoLocation(95, 126.7).isValid()).toBe(false);
    expect(new GeoLocation(37.4, 200).isValid()).toBe(false);
    expect(new GeoLocation('37.450701', '126.570667').isValid()).toBe(true);
  });
});

describe('Hospital', () => {
  test('maps raw API DTO and checks business hours accurately', () => {
    const hospital = Hospital.fromApiDto({
      BIZPLC_NM: '시흥성모병원',
      REFINE_WGS84_LAT: 37.35,
      REFINE_WGS84_LOGT: 126.73,
      HOS_TIME: '09:00~18:00',
      REFINE_ROADNM_ADDR: '경기도 시흥시',
      LOCPLC_FACLT_TELNO_DTLS: '031-000-0000',
    });

    expect(hospital.name).toBe('시흥성모병원');
    expect(hospital.isOpenAt(new Date(2026, 0, 1, 10, 30))).toBe(true);
    expect(hospital.isOpenAt(new Date(2026, 0, 1, 18, 0))).toBe(false);
    expect(hospital.isOpenAt(new Date(2026, 0, 1, 8, 59))).toBe(false);
  });

  test('finds nearest hospital index from center location', () => {
    const center = new GeoLocation(37.4, 126.7);
    const list = [
      new Hospital({ name: 'Far', lat: 37.9, lng: 127.2 }),
      new Hospital({ name: 'Near', lat: 37.401, lng: 126.701 }),
    ];

    expect(Hospital.findNearestIndex(list, center)).toBe(1);
  });
});

describe('AuthValidator', () => {
  test('strips hyphens and validates member login payload', () => {
    const result = AuthValidator.validateMemberLogin({
      phoneNum: '010-1234-5678',
      rrNum: '990101-1234567',
    });

    expect(result.valid).toBe(true);
    expect(result.payload).toEqual({
      phoneNum: '01012345678',
      rrNum: '9901011234567',
    });
  });

  test('rejects invalid phone/RRN formats and weak enterprise passwords', () => {
    expect(
      AuthValidator.validateMemberLogin({ phoneNum: '123', rrNum: '9901011234567' }).valid
    ).toBe(false);
    expect(
      AuthValidator.validateMemberLogin({ phoneNum: '01012345678', rrNum: '12345' }).valid
    ).toBe(false);
    expect(
      AuthValidator.validateEnterpriseJoin({
        enterpriseName: '테스트병원',
        enterpriseId: 'test',
        enterprisePw: 'short',
        enterprisePwToCheck: 'short',
      }).valid
    ).toBe(false);
  });

  test('rejects mismatched enterprise passwords', () => {
    const result = AuthValidator.validateEnterpriseJoin({
      enterpriseName: '테스트병원',
      enterpriseId: 'test',
      enterprisePw: 'StrongPass1',
      enterprisePwToCheck: 'StrongPass2',
    });

    expect(result.valid).toBe(false);
  });
});

describe('SessionManager, ApiClient & UrlValidator', () => {
  test('stores session cleanly, isolates roles, and separates cookie markers from JWTs', () => {
    const manager = new SessionManager(createMockStorage());
    manager.setMemberSession({ userName: '홍길동', token: undefined });

    expect(manager.isMemberAuthenticated()).toBe(true);
    expect(manager.getUserName()).toBe('홍길동');
    expect(manager.getToken()).toBe('');

    manager.setEnterpriseSession({ enterpriseName: '시흥병원', token: 'jwt.token.value' });
    expect(manager.isEnterpriseAuthenticated()).toBe(true);
    expect(manager.isMemberAuthenticated()).toBe(false);
    expect(manager.getUserName()).toBe('');
    expect(manager.getToken()).toBe('jwt.token.value');

    manager.clearSession();
    expect(manager.isEnterpriseAuthenticated()).toBe(false);
    expect(manager.getToken()).toBe('');
  });

  test('ApiClient enables withCredentials, attaches Bearer token, and normalizes 429/422 errors', () => {
    const client = new ApiClient({
      baseURL: 'https://example.test',
      getAuthToken: () => 'signed.jwt.token',
    });
    expect(client.http.defaults.withCredentials).toBe(true);

    const requestInterceptor = client.http.interceptors.request.handlers[0].fulfilled;
    const enriched = requestInterceptor({ headers: {} });
    expect(enriched.headers.Authorization).toBe('Bearer signed.jwt.token');

    const rateErr = client.normalizeError({ response: { status: 429 } });
    expect(rateErr.code).toBe('RATE_LIMIT_ERROR');
    expect(rateErr.status).toBe(429);

    const valErr = client.normalizeError({ response: { status: 422 } });
    expect(valErr.code).toBe('VALIDATION_ERROR');
  });

  test('allows only https URLs and blocks javascript/http schemes', () => {
    expect(UrlValidator.isSafeExternalUrl('https://pf.kakao.com/_xoxlxdrxj/chat')).toBe(true);
    expect(UrlValidator.isSafeExternalUrl('http://pf.kakao.com/_xoxlxdrxj/chat')).toBe(false);
    // eslint-disable-next-line no-script-url
    expect(UrlValidator.isSafeExternalUrl('javascript:alert(1)')).toBe(false);
  });
});

describe('Services & Components', () => {
  test('AuthService.logout revokes server session and clears local session', () => {
    const deletedPaths = [];
    const mockApi = {
      delete: async (path) => {
        deletedPaths.push(path);
        return { message: 'Logout successful!' };
      },
    };
    const manager = new SessionManager(createMockStorage());
    manager.setMemberSession({ userName: '홍길동', token: 'jwt.abc.def' });

    const service = new AuthService(mockApi, manager);
    service.logout();

    expect(deletedPaths).toEqual(['/api/v1/auth/members/sessions']);
    expect(manager.isMemberAuthenticated()).toBe(false);
  });

  test('HospitalService rejects unsupported categories and encodes params safely', async () => {
    const calls = [];
    const mockApi = {
      get: async (path, opts) => {
        calls.push({ path, opts });
        return [{ BIZPLC_NM: '테스트병원', REFINE_WGS84_LAT: 37.3, REFINE_WGS84_LOGT: 126.7 }];
      },
    };
    const service = new HospitalService(mockApi);

    await expect(service.fetchByCategory('../admin')).rejects.toThrow('Unsupported hospital category');

    const hospitals = await service.fetchByCategory('nae');
    expect(hospitals).toHaveLength(1);
    expect(hospitals[0]).toBeInstanceOf(Hospital);
    expect(calls[0]).toEqual({
      path: '/api/v1/hospitals',
      opts: { params: { category: 'nae' }, signal: undefined },
    });

    await service.fetchDetailByName('테스트병원');
    expect(calls[1]).toEqual({
      path: '/api/v1/hospitals',
      opts: { params: { name: '테스트병원' }, signal: undefined },
    });
  });

  test('ReservationService calls RESTful /api/v1/doctors & /api/v1/reservations via params', async () => {
    const calls = [];
    const mockApi = {
      get: async (path, opts) => {
        calls.push({ path, opts });
        return [];
      },
    };
    const service = new ReservationService(mockApi, new SessionManager(null));

    await service.fetchDoctorsByEnterprise('A&B=1 병원');
    expect(calls[0]).toEqual({
      path: '/api/v1/doctors',
      opts: { params: { enterprise_name: 'A&B=1 병원' }, signal: undefined },
    });

    await service.fetchEnterpriseHistory('시흥배곧병원');
    expect(calls[1]).toEqual({
      path: '/api/v1/reservations',
      opts: { params: { enterprise_name: '시흥배곧병원' }, signal: undefined },
    });
    expect(Reservation.isBookableTime('20:00')).toBe(true);
    expect(Reservation.isBookableTime('09:00')).toBe(false);
  });

  test('Info zero-dependency carousel switches slides cleanly', () => {
    render(<Info />);
    const tab1 = screen.getByRole('tab', { name: '1번 배너 보기' });
    const tab2 = screen.getByRole('tab', { name: '2번 배너 보기' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(tab2);
    expect(tab2).toHaveAttribute('aria-selected', 'true');
  });
});
