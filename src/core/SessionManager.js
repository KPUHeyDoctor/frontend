import { STORAGE_KEYS } from '../config/constants';

const COOKIE_AUTH_MARKER = 'authenticated';

/**
 * Encapsulates client session storage with defensive parsing,
 * cross-role isolation, and no long-lived localStorage persistence.
 */
export class SessionManager {
  constructor(storage = typeof window !== 'undefined' ? window.sessionStorage : null) {
    this.storage = storage;
  }

  #getItem(key) {
    if (!this.storage) {
      return null;
    }
    try {
      const value = this.storage.getItem(key);
      if (value === null || value === 'undefined' || value === 'null') {
        return null;
      }
      return value;
    } catch {
      return null;
    }
  }

  #setItem(key, value) {
    if (!this.storage || value === undefined || value === null) {
      return;
    }
    try {
      this.storage.setItem(key, String(value));
    } catch {
      // Ignore storage quota or privacy mode errors cleanly
    }
  }

  #removeItem(key) {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
  }

  setMemberSession({ userName, token }) {
    this.#removeItem(STORAGE_KEYS.ENTERPRISE_NAME);
    if (userName) {
      this.#setItem(STORAGE_KEYS.USER_NAME, userName);
    }
    if (token) {
      this.#setItem(STORAGE_KEYS.SESSION_TOKEN, token);
    } else if (userName) {
      this.#setItem(STORAGE_KEYS.SESSION_TOKEN, COOKIE_AUTH_MARKER);
    }
  }

  setEnterpriseSession({ enterpriseName, token }) {
    this.#removeItem(STORAGE_KEYS.USER_NAME);
    if (enterpriseName) {
      this.#setItem(STORAGE_KEYS.ENTERPRISE_NAME, enterpriseName);
    }
    if (token) {
      this.#setItem(STORAGE_KEYS.SESSION_TOKEN, token);
    } else if (enterpriseName) {
      this.#setItem(STORAGE_KEYS.SESSION_TOKEN, COOKIE_AUTH_MARKER);
    }
  }

  getToken() {
    const token = this.#getItem(STORAGE_KEYS.SESSION_TOKEN);
    if (!token || token === COOKIE_AUTH_MARKER) {
      return '';
    }
    return token;
  }

  isMemberAuthenticated() {
    return Boolean(this.#getItem(STORAGE_KEYS.SESSION_TOKEN) && this.getUserName());
  }

  isEnterpriseAuthenticated() {
    return Boolean(this.#getItem(STORAGE_KEYS.SESSION_TOKEN) && this.getEnterpriseName());
  }

  getUserName() {
    return this.#getItem(STORAGE_KEYS.USER_NAME) || '';
  }

  getEnterpriseName() {
    return this.#getItem(STORAGE_KEYS.ENTERPRISE_NAME) || '';
  }

  setRegisteredUserName(userName) {
    this.#setItem(STORAGE_KEYS.USER_NAME, userName);
  }

  setRegisteredEnterpriseName(enterpriseName) {
    this.#setItem(STORAGE_KEYS.ENTERPRISE_NAME, enterpriseName);
  }

  clearSession() {
    this.#removeItem(STORAGE_KEYS.SESSION_TOKEN);
    this.#removeItem(STORAGE_KEYS.USER_NAME);
    this.#removeItem(STORAGE_KEYS.ENTERPRISE_NAME);
    this.#removeItem(STORAGE_KEYS.LEGACY_TOKEN);

    // Purge any legacy localStorage keys left from earlier versions
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.LEGACY_TOKEN);
        window.localStorage.removeItem(STORAGE_KEYS.USER_NAME);
        window.localStorage.removeItem(STORAGE_KEYS.ENTERPRISE_NAME);
      } catch {
        // Ignore storage errors
      }
    }
  }

  getJson(key, fallback = []) {
    const raw = this.#getItem(key);
    if (!raw) {
      return fallback;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  setJson(key, value) {
    if (!this.storage) {
      return;
    }
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }
}
