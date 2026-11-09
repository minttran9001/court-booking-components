import type { Coordinates } from "../../types/location";

export function parseCoordinate(value: string | null | undefined): number | null {
  if (value == null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseCoordinates(
  latitude: string | null | undefined,
  longitude: string | null | undefined,
): Coordinates | null {
  const lat = parseCoordinate(latitude);
  const lng = parseCoordinate(longitude);
  return lat == null || lng == null ? null : { latitude: lat, longitude: lng };
}

export function hasCoordinates(
  latitude: string | null | undefined,
  longitude: string | null | undefined,
): boolean {
  return parseCoordinates(latitude, longitude) != null;
}
