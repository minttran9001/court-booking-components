import { Money } from "./money";

type LineItemMetadata = {
  courtId?: number;
  courtName?: string;
  date?: string;
  start?: string;
  end?: string;
  rate?: string;
  base?: string;
};

export type LineItem = {
  type: string;
  code: string;
  label: string;
  quantity: number;
  unitPrice: Money;
  lineTotal: Money;
  includeFor: ("customer" | "provider")[];
  bears?: "customer" | "provider";
  metadata?: LineItemMetadata;
};

export type SpeculatedLineItemsResponse = {
  lineItems: LineItem[];
  payInTotal: Money;
  payOutTotal?: Money;
};
