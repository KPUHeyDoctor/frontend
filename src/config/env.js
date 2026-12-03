/**
 * Centralized environment configuration.
 * All external URLs and runtime settings are read from REACT_APP_* variables
 * with safe production defaults.
 */
const DEFAULT_API_BASE_URL = 'https://tukdoctor.shop';
const DEFAULT_KAKAO_CHAT_URL = 'https://pf.kakao.com/_xoxlxdrxj/chat';

export const ENV = Object.freeze({
  API_BASE_URL: (process.env.REACT_APP_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, ''),
  KAKAO_MAP_APP_KEY: (process.env.REACT_APP_KAKAO_MAP_APP_KEY || '').trim(),
  KAKAO_CHAT_URL: process.env.REACT_APP_KAKAO_CHAT_URL || DEFAULT_KAKAO_CHAT_URL,
  API_TIMEOUT_MS: Number(process.env.REACT_APP_API_TIMEOUT_MS) || 10000,
});
