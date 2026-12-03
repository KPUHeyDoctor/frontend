import { API_ENDPOINTS } from '../config/constants';

/**
 * Service encapsulating RESTful v1 member and enterprise account & session workflows.
 */
export class AuthService {
  constructor(apiClient, sessionManager) {
    this.api = apiClient;
    this.session = sessionManager;
  }

  async loginMember(payload) {
    const data = await this.api.post(API_ENDPOINTS.MEMBER_SESSIONS, payload);

    if (data?.userName) {
      this.session.setMemberSession({
        userName: data.userName,
        token: data.token,
      });
      return { ok: true, userName: data.userName };
    }

    return {
      ok: false,
      message: '로그인 정보가 올바르지 않습니다.',
    };
  }

  async joinMember(payload) {
    try {
      const data = await this.api.post(API_ENDPOINTS.MEMBERS, payload);

      if (data?.message === 'ok') {
        this.session.setRegisteredUserName(payload.userName);
        return { ok: true };
      }

      return {
        ok: false,
        message: data?.error || '회원가입에 실패했습니다. 다시 시도해주세요.',
      };
    } catch (error) {
      if (error?.status === 409) {
        return { ok: false, message: '이미 등록된 계정 정보입니다.' };
      }
      throw error;
    }
  }

  async loginEnterprise(payload) {
    const data = await this.api.post(API_ENDPOINTS.ENTERPRISE_SESSIONS, payload);

    if (data && 'enterpriseName' in data && data.enterpriseName) {
      this.session.setEnterpriseSession({
        enterpriseName: data.enterpriseName,
        token: data.token,
      });
      return { ok: true, enterpriseName: data.enterpriseName };
    }

    return {
      ok: false,
      message: '로그인 정보가 올바르지 않습니다.',
    };
  }

  async joinEnterprise(payload) {
    try {
      const data = await this.api.post(API_ENDPOINTS.ENTERPRISES, payload);

      if (data?.message === 'ok') {
        this.session.setRegisteredEnterpriseName(payload.enterpriseName);
        return { ok: true };
      }

      return {
        ok: false,
        message: data?.error || '회원가입에 실패했습니다. 다시 시도해주세요.',
      };
    } catch (error) {
      if (error?.status === 409) {
        return { ok: false, message: '이미 등록된 병원 계정입니다.' };
      }
      throw error;
    }
  }

  logout() {
    const isEnterprise = this.session.isEnterpriseAuthenticated();
    const isMember = this.session.isMemberAuthenticated();
    const endpoint = isEnterprise
      ? API_ENDPOINTS.ENTERPRISE_SESSIONS
      : isMember
        ? API_ENDPOINTS.MEMBER_SESSIONS
        : null;

    if (endpoint && typeof this.api?.delete === 'function') {
      // Trigger server-side JWT jti revocation & HttpOnly cookie clearing best-effort
      Promise.resolve(this.api.delete(endpoint)).catch(() => {});
    }

    this.session.clearSession();
  }
}
