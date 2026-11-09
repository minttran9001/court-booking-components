"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type UserGeoCoordinates = {
  latitude: number | undefined;
  longitude: number | undefined;
};

export const UserGeoCoordinatesContext = createContext<UserGeoCoordinates>({
  latitude: undefined,
  longitude: undefined,
});

export function UserGeoCoordinatesProvider({ children }: { children: ReactNode }) {
  const [coordinates, setCoordinates] = useState<UserGeoCoordinates>({
    latitude: undefined,
    longitude: undefined,
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    window.navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error(error);
      },
      {
        timeout: 10000,
        maximumAge: 0,
        enableHighAccuracy: true,
      },
    );
  }, []);

  return (
    <UserGeoCoordinatesContext.Provider value={coordinates}>
      {children}
    </UserGeoCoordinatesContext.Provider>
  );
}

export function useUserGeoCoordinates(): UserGeoCoordinates {
  return useContext(UserGeoCoordinatesContext);
}
