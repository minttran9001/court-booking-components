export type Coordinates = {
  latitude: number;
  longitude: number;
};

export interface LocationSuggestion {
  id: string;
  placeName: string;
  latitude: string;
  longitude: string;
}

export type StaticMapOptions = {
  width?: number;
  height?: number;
  zoom?: number;
  retina?: boolean;
};

/** What the UI needs from a maps vendor. Each vendor lives in `utils/location/providers/`. */
export interface LocationService {
  searchLocations(
    query: string,
    options?: { signal?: AbortSignal },
  ): Promise<LocationSuggestion[]>;
  staticMapUrl(coordinates: Coordinates, options?: StaticMapOptions): string;
}
