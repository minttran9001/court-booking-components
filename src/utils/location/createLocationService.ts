import * as mapbox from "./providers/mapbox";
import type { LocationService } from "../../types/location";

const providers = {
  mapbox: mapbox.createService,
} satisfies Record<string, (accessToken: string) => LocationService>;

export type LocationProvider = keyof typeof providers;

export type LocationServiceConfig = {
  provider: LocationProvider;
  accessToken?: string | null;
};

/** Returns null when no access token is set, which turns location search and maps off. */
export function createLocationService({
  provider,
  accessToken,
}: LocationServiceConfig): LocationService | null {
  return accessToken ? providers[provider](accessToken) : null;
}
