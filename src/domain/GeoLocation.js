/**
 * Immutable geographic coordinate value object with Haversine distance calculation.
 */
export class GeoLocation {
  static EARTH_RADIUS_KM = 6371;

  constructor(lat, lng) {
    this.lat =
      lat === null || lat === undefined || String(lat).trim() === ''
        ? Number.NaN
        : Number(lat);
    this.lng =
      lng === null || lng === undefined || String(lng).trim() === ''
        ? Number.NaN
        : Number(lng);
  }

  isValid() {
    return (
      Number.isFinite(this.lat) &&
      Number.isFinite(this.lng) &&
      this.lat >= -90 &&
      this.lat <= 90 &&
      this.lng >= -180 &&
      this.lng <= 180
    );
  }

  toPosition() {
    return { lat: this.lat, lng: this.lng };
  }

  distanceKmTo(other) {
    if (!this.isValid() || !other || !other.isValid()) {
      return Number.POSITIVE_INFINITY;
    }

    const toRad = (deg) => deg * (Math.PI / 180);
    const dLat = toRad(other.lat - this.lat);
    const dLng = toRad(other.lng - this.lng);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(this.lat)) *
        Math.cos(toRad(other.lat)) *
        Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return GeoLocation.EARTH_RADIUS_KM * c;
  }

  static fromRaw(raw) {
    if (!raw) {
      return null;
    }
    return new GeoLocation(raw.lat, raw.lng);
  }
}
