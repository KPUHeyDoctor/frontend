import { ApiClient } from '../core/ApiClient';
import { SessionManager } from '../core/SessionManager';
import { AuthService } from './AuthService';
import { HospitalService } from './HospitalService';
import { ReservationService } from './ReservationService';

/**
 * Composition root assembling shared OOP core and domain services.
 */
export const sessionManager = new SessionManager();
export const apiClient = new ApiClient({
  getAuthToken: () => sessionManager.getToken(),
});
export const authService = new AuthService(apiClient, sessionManager);
export const hospitalService = new HospitalService(apiClient);
export const reservationService = new ReservationService(apiClient, sessionManager);
