import { PublicOwner } from "./courtCenters";
import { Transaction } from "./transaction";
import { CourtCenter } from "./courtCenters";

export type Review = {
  id: number;
  transaction: Transaction;
  reviewer: PublicOwner;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  courtCenter: CourtCenter;
};
