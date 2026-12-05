import {
  NearbyRadii,
  accidentStatuses,
  type AccidentMapBounds,
  type AccidentStatus,
  type NearbyRadius,
} from "@/lib/accident-constants";

export function isValidMapBounds(bounds: AccidentMapBounds) {
  return (
    Number.isFinite(bounds.west) &&
    Number.isFinite(bounds.south) &&
    Number.isFinite(bounds.east) &&
    Number.isFinite(bounds.north) &&
    bounds.west <= bounds.east &&
    bounds.south <= bounds.north
  );
}

export function isValidNearbyCoordinates(lat: number, lng: number) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function isValidNearbyRadius(
  radiusMeters: number
): radiusMeters is NearbyRadius {
  return NearbyRadii.includes(radiusMeters as NearbyRadius);
}

export function normalizeAccidentStatus(
  status?: AccidentStatus | "すべて" | string
): AccidentStatus | undefined {
  return accidentStatuses.includes(status as AccidentStatus)
    ? (status as AccidentStatus)
    : undefined;
}
