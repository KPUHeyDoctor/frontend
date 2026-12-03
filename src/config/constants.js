export const API_ENDPOINTS = Object.freeze({
  HOSPITALS: '/api/v1/hospitals',
  MEMBERS: '/api/v1/members',
  ENTERPRISES: '/api/v1/enterprises',
  MEMBER_SESSIONS: '/api/v1/auth/members/sessions',
  ENTERPRISE_SESSIONS: '/api/v1/auth/enterprises/sessions',
  DOCTORS: '/api/v1/doctors',
  RESERVATIONS: '/api/v1/reservations',
  RESERVATION_CONFIRMATION: '/api/v1/reservations/confirmation',
});

export const MAP_CONFIG = Object.freeze({
  DEFAULT_CENTER: Object.freeze({
    lat: 37.450701,
    lng: 126.570667,
  }),
  DEFAULT_LEVEL: 3,
  MARKER_ICONS: Object.freeze({
    CURRENT_LOCATION: '/img/cloca.gif',
    OPEN_HOSPITAL: '/img/start1.png',
    CLOSED_HOSPITAL: '/img/end1.png',
  }),
  MARKER_SIZES: Object.freeze({
    CURRENT_MAIN: Object.freeze({ width: 50, height: 50 }),
    CURRENT_CATEGORY: Object.freeze({ width: 30, height: 30 }),
    STANDARD: Object.freeze({ width: 30, height: 30 }),
    NEAREST: Object.freeze({ width: 60, height: 60 }),
  }),
});

export const HOSPITAL_CATEGORIES = Object.freeze({
  ALL: Object.freeze({ key: 'all', label: '전체병원', suggestLabel: '가까운 전체병원 확인하기' }),
  NAE: Object.freeze({ key: 'nae', label: '내과', suggestLabel: '가까운 내과 확인하기' }),
  EBIN: Object.freeze({ key: 'ebin', label: '이비인후과', suggestLabel: '가까운 이비인후과 확인하기' }),
  KIDS: Object.freeze({ key: 'kids', label: '소아과', suggestLabel: '가까운 소아과 확인하기' }),
  BONE: Object.freeze({ key: 'bone', label: '정형외과', suggestLabel: '가까운 정형외과 확인하기' }),
});

export const HOSPITAL_CATEGORY_LIST = Object.freeze([
  HOSPITAL_CATEGORIES.ALL,
  HOSPITAL_CATEGORIES.NAE,
  HOSPITAL_CATEGORIES.EBIN,
  HOSPITAL_CATEGORIES.KIDS,
  HOSPITAL_CATEGORIES.BONE,
]);

export const RESERVATION_TIME_GROUPS = Object.freeze([
  Object.freeze({
    id: 'morning',
    label: '오전',
    bookable: false,
    slots: Object.freeze(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']),
  }),
  Object.freeze({
    id: 'afternoon',
    label: '오후',
    bookable: false,
    slots: Object.freeze([
      '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
    ]),
  }),
  Object.freeze({
    id: 'evening',
    label: '야간',
    bookable: true,
    slots: Object.freeze(['20:00', '20:30', '21:00', '21:30', '22:00', '22:30']),
  }),
]);

export const STORAGE_KEYS = Object.freeze({
  SESSION_TOKEN: 'heydoctor_session_token',
  USER_NAME: 'userName',
  ENTERPRISE_NAME: 'enterpriseName',
  RESERVATIONS: 'reservations',
  LEGACY_TOKEN: 'token',
});
