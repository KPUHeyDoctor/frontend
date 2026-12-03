import { API_ENDPOINTS, STORAGE_KEYS } from '../config/constants';
import { Reservation } from '../domain/Reservation';

/**
 * Service handling RESTful `/api/v1/doctors` and `/api/v1/reservations` operations.
 */
export class ReservationService {
  constructor(apiClient, sessionManager) {
    this.api = apiClient;
    this.session = sessionManager;
  }

  async fetchDoctorsByEnterprise(enterpriseName, { signal } = {}) {
    if (!enterpriseName) {
      return [];
    }

    const data = await this.api.get(API_ENDPOINTS.DOCTORS, {
      params: { enterprise_name: enterpriseName },
      signal,
    });

    return Array.isArray(data) ? data : [];
  }

  async fetchEnterpriseHistory(enterpriseName, { signal } = {}) {
    if (!enterpriseName) {
      return [];
    }

    const data = await this.api.get(API_ENDPOINTS.RESERVATIONS, {
      params: { enterprise_name: enterpriseName },
      signal,
    });

    if (!Array.isArray(data)) {
      return [];
    }

    return [...data].sort((a, b) =>
      String(b.historyTime ?? '').localeCompare(String(a.historyTime ?? ''))
    );
  }

  saveLocalReservation(reservation) {
    const existing = this.session.getJson(STORAGE_KEYS.RESERVATIONS, []);
    const records = Array.isArray(existing) ? existing : [];
    const next = [...records, reservation.toRecord()];
    this.session.setJson(STORAGE_KEYS.RESERVATIONS, next);
  }

  getUserReservations(userName) {
    if (!userName) {
      return [];
    }

    const stored = this.session.getJson(STORAGE_KEYS.RESERVATIONS, []);
    if (!Array.isArray(stored)) {
      return [];
    }

    return stored
      .filter((item) => item && item.username === userName)
      .map((item) => Reservation.fromRecord(item))
      .filter(Boolean)
      .reverse();
  }
}
