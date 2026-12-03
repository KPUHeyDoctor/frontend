/**
 * Immutable geographic coordinate value object with Haversine distance calculation.
 */
export class GeoLocation {
  static EARTH_RADIUS_KM = 6371;

  constructor(lat, lng) {
    this.lat = Number(lat);
    this.lng = Number(lng);
  }

  isValid() {
    return Number.isFinite(this.lat) && Number.isFinite(this.lng);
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
