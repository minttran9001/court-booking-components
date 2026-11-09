import type { LocationService } from "../../../types/location";

interface GeocodingResponse {
  features: Array<{
    id: string;
    place_name: string;
    center: [number, number];
  }>;
}

export function createService(accessToken: string): LocationService {
  return {
    async searchLocations(query, { signal } = {}) {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length < 2) {
        return [];
      }

      const url = new URL(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(trimmedQuery)}.json`,
      );
      url.searchParams.set("access_token", accessToken);
      url.searchParams.set("autocomplete", "true");
      url.searchParams.set("limit", "6");
      url.searchParams.set("types", "address,place,poi,locality,neighborhood");

      const response = await fetch(url.toString(), { signal });
      if (!response.ok) {
        throw new Error("Failed to search locations.");
      }

      const data = (await response.json()) as GeocodingResponse;
      return data.features.map((feature) => ({
        id: feature.id,
        placeName: feature.place_name,
        longitude: feature.center[0].toFixed(6),
        latitude: feature.center[1].toFixed(6),
      }));
    },

    staticMapUrl({ latitude, longitude }, { width = 800, height = 360, zoom = 14, retina = true } = {}) {
      const pin = `pin-l+2563eb(${longitude},${latitude})`;
      const center = `${longitude},${latitude},${zoom},0,0`;
      const size = `${width}x${height}${retina ? "@2x" : ""}`;

      const url = new URL(
        `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/${pin}/${center}/${size}`,
      );
      url.searchParams.set("access_token", accessToken);
      return url.toString();
    },
  };
}
