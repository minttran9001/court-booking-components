import { createEntityAdapter } from "@reduxjs/toolkit";
import type { CourtCenter } from "../../types/courtCenters";

export const courtCentersAdapter = createEntityAdapter<CourtCenter, number>({
  selectId: (center) => center.id,
});

export const courtCentersInitialState = courtCentersAdapter.getInitialState();
