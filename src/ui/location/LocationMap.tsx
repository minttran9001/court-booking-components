"use client";

import { MapPin } from "lucide-react";

import { cn } from "../../utils/cn";
import { parseCoordinates } from "../../utils/location/coordinates";
import { useSharedUi } from "../SharedUiProvider";

type LocationMapProps = {
  latitude: string | null;
  longitude: string | null;
  label?: string;
  className?: string;
};

export function LocationMap({
  latitude,
  longitude,
  label = "Venue location",
  className,
}: LocationMapProps) {
  const { locationService } = useSharedUi();
  const coordinates = parseCoordinates(latitude, longitude);

  if (!locationService || !coordinates) {
    return (
      <div
        className={cn(
          "flex aspect-[16/7] items-center justify-center rounded-xl bg-muted px-4 text-center text-sm text-muted-foreground",
          className,
        )}
      >
        <div className="flex flex-col items-center gap-2">
          <MapPin className="size-5" />
          <p>Location map unavailable without coordinates.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative aspect-[16/7] overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={locationService.staticMapUrl(coordinates)}
        alt={`Map showing ${label}`}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </div>
  );
}
