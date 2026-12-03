import { API_ENDPOINTS, HOSPITAL_CATEGORIES } from '../config/constants';
import { Hospital } from '../domain/Hospital';

const ALLOWED_CATEGORY_KEYS = new Set(
  Object.values(HOSPITAL_CATEGORIES).map((category) => category.key)
);

/**
 * Service for querying RESTful `/api/v1/hospitals` collection and detail records.
 */
export class HospitalService {
  constructor(apiClient) {
    this.api = apiClient;
  }

  async fetchByCategory(categoryKey, { signal } = {}) {
    if (!ALLOWED_CATEGORY_KEYS.has(categoryKey)) {
      throw new Error(`Unsupported hospital category: ${categoryKey}`);
    }

    const data = await this.api.get(API_ENDPOINTS.HOSPITALS, {
      params: { category: categoryKey },
      signal,
    });

    if (!Array.isArray(data)) {
      return [];
    }

    return data.map((dto) => Hospital.fromApiDto(dto));
  }

  async fetchDetailByName(hospitalName, { signal } = {}) {
    if (!hospitalName) {
      return null;
    }

    const data = await this.api.get(API_ENDPOINTS.HOSPITALS, {
      params: { name: hospitalName },
      signal,
    });

    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    return Hospital.fromApiDto(data[0]);
  }
}
