import type { CourtSummary } from "../../types/courtCenters";

export function courtSportId(court: Pick<CourtSummary, "sport">): number {
  return typeof court.sport === "number" ? court.sport : court.sport.id;
}

export function courtSportName(
  court: Pick<CourtSummary, "sport">,
  sportsById?: Map<number, string>,
): string {
  if (typeof court.sport !== "number") {
    return court.sport.name;
  }
  return sportsById?.get(court.sport) ?? "";
}
