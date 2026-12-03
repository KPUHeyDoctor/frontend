import axios from 'axios';
import { ENV } from '../config/env';

/**
 * Normalized API error class to prevent leaking raw HTTP/server internals.
 */
export class ApiError extends Error {
  constructor(message, { status = null, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Object-oriented HTTP client wrapping Axios with timeout, credentialed HttpOnly
 * cookie forwarding, Bearer JWT attachment, safe parameter encoding, and normalized errors.
 */
export class ApiClient {
  constructor({
    baseURL = ENV.API_BASE_URL,
    timeout = ENV.API_TIMEOUT_MS,
    getAuthToken = null,
  } = {}) {
    this.getAuthToken = typeof getAuthToken === 'function' ? getAuthToken : null;
    this.http = axios.create({
      baseURL,
      timeout,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.http.interceptors.request.use((config) => {
      const token = this.getAuthToken ? this.getAuthToken() : '';
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  async get(path, { params, signal } = {}) {
    try {
      const response = await this.http.get(path, { params, signal });
      return response.data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async post(path, payload, { signal } = {}) {
    try {
      const response = await this.http.post(path, payload, { signal });
      return response.data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async patch(path, payload, { signal } = {}) {
    try {
      const response = await this.http.patch(path, payload, { signal });
      return response.data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  async delete(path, { data, params, signal } = {}) {
    try {
      const response = await this.http.delete(path, { data, params, signal });
      return response.data;
    } catch (error) {
      throw this.normalizeError(error);
    }
  }

  normalizeError(error) {
    if (axios.isCancel(error) || error?.name === 'CanceledError') {
      return new ApiError('요청이 취소되었습니다.', { code: 'REQUEST_CANCELED' });
    }

    const status = error?.response?.status ?? null;
    const responseData = error?.response?.data;
    const safeServerMessage =
      typeof responseData?.error === 'string'
        ? responseData.error
        : typeof responseData?.detail === 'string'
          ? responseData.detail
          : null;

    if (status === 401 || status === 403) {
      return new ApiError('인증 또는 권한을 확인해 주세요.', { status, code: 'AUTH_ERROR' });
    }
    if (status === 409) {
      return new ApiError(safeServerMessage || '이미 등록된 정보입니다.', {
        status,
        code: 'CONFLICT_ERROR',
      });
    }
    if (status === 422) {
      return new ApiError('입력 형식을 다시 확인해 주세요.', {
        status,
        code: 'VALIDATION_ERROR',
      });
    }
    if (status === 429) {
      return new ApiError('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.', {
        status,
        code: 'RATE_LIMIT_ERROR',
      });
    }
    if (status === 400 || status === 404) {
      return new ApiError(safeServerMessage || '요청을 처리할 수 없습니다.', {
        status,
        code: 'CLIENT_ERROR',
      });
    }
    if (status && status >= 500) {
      return new ApiError('서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', {
        status,
        code: 'SERVER_ERROR',
      });
    }
    return new ApiError('네트워크 요청 처리 중 오류가 발생했습니다.', {
      status,
      code: 'NETWORK_ERROR',
    });
  }
}
