import { ENV } from './env';
import { ROUTES } from './routes';

/**
 * Centralized top & bottom banner definitions for the mobile app shell.
 * Supports internal route navigation, safe external https links, or future
 * App Store / Google Play AdMob / server-driven banner injection via slot IDs.
 */
export const BANNER_SLOTS = Object.freeze({
  TOP: 'heydoctor-mobile-top-banner',
  BOTTOM: 'heydoctor-mobile-bottom-banner',
});

export const MOBILE_TOP_BANNERS = Object.freeze([
  Object.freeze({
    id: 'top-nearby-map',
    title: '지금 열려 있는 주변 병원 바로 찾기',
    description: '현재 위치 기준으로 진료 중인 병원을 확인하세요',
    actionLabel: '지도 보기',
    actionType: 'route',
    target: `${ROUTES.MAP}?category=all`,
    tone: 'primary',
  }),
  Object.freeze({
    id: 'top-night-reservation',
    title: '야간 진료 20:00 ~ 22:30 온라인 예약',
    description: '대기 없이 의료진과 시간을 미리 예약할 수 있어요',
    actionLabel: '예약하기',
    actionType: 'route',
    target: `${ROUTES.MAP}?category=nae`,
    tone: 'teal',
  }),
]);

export const MOBILE_BOTTOM_BANNERS = Object.freeze([
  Object.freeze({
    id: 'bottom-ai-consult',
    title: '증상이 애매할 땐 HeyDoctor AI 챗봇 상담',
    description: '증상에 맞는 진료과와 가까운 병원을 안내해 드려요',
    actionLabel: '상담 시작',
    actionType: 'external',
    target: ENV.KAKAO_CHAT_URL,
    tone: 'surface',
  }),
  Object.freeze({
    id: 'bottom-category-kids',
    title: '내과 · 이비인후과 · 소아과 · 정형외과 한눈에',
    description: '진료과별 가까운 병원을 지도에서 빠르게 비교해 보세요',
    actionLabel: '병원 찾기',
    actionType: 'route',
    target: ROUTES.MAP,
    tone: 'surface',
  }),
]);
