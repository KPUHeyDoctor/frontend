import { GeoLocation } from './GeoLocation';

/**
 * Hospital domain entity encapsulating raw API DTO mapping,
 * business-hour evaluation, and proximity comparison.
 */
export class Hospital {
  constructor({
    id,
    name = '',
    lat = NaN,
    lng = NaN,
    businessHours = '',
    address = '',
    phone = '',
  }) {
    this.id = id || `${name}_${lat}_${lng}`;
    this.name = name;
    this.location = new GeoLocation(lat, lng);
    this.businessHours = businessHours;
    this.address = address;
    this.phone = phone;
  }

  get lat() {
    return this.location.lat;
  }

  get lng() {
    return this.location.lng;
  }

  get position() {
    return this.location.toPosition();
  }

  isOpenAt(now = new Date()) {
    return Hospital.isOpenDuring(this.businessHours, now);
  }

  distanceKmFrom(originLocation) {
    return this.location.distanceKmTo(originLocation);
  }

  static isOpenDuring(timeStr, now = new Date()) {
    if (!timeStr || typeof timeStr !== 'string') {
      return true;
    }

    const parts = timeStr.split(/[:~-]/).map((token) => Number(token.trim()));
    if (parts.length < 4 || parts.slice(0, 4).some((value) => Number.isNaN(value))) {
      return true;
    }

    const [startHour, startMinute, endHour, endMinute] = parts;
    const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
    const startTotalMinutes = startHour * 60 + startMinute;
    const endTotalMinutes = endHour * 60 + endMinute;

    return currentTotalMinutes >= startTotalMinutes && currentTotalMinutes < endTotalMinutes;
  }

  static findNearestIndex(hospitals, centerLocation) {
    if (!Array.isArray(hospitals) || hospitals.length === 0 || !centerLocation) {
      return null;
    }

    let nearestIndex = null;
    let minDistance = Number.POSITIVE_INFINITY;

    hospitals.forEach((hospital, index) => {
      const distance = hospital.distanceKmFrom(centerLocation);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }

  static fromApiDto(dto = {}) {
    return new Hospital({
      id: dto.HOS_ID ?? dto.id ?? dto.hospitalId,
      name: dto.BIZPLC_NM ?? dto.name ?? '',
      lat: dto.REFINE_WGS84_LAT ?? dto.lat,
      lng: dto.REFINE_WGS84_LOGT ?? dto.lng,
      businessHours: dto.HOS_TIME ?? dto.time ?? '',
      address: dto.REFINE_ROADNM_ADDR ?? dto.address ?? '',
      phone: dto.LOCPLC_FACLT_TELNO_DTLS ?? dto.phone ?? '',
    });
  }
}
