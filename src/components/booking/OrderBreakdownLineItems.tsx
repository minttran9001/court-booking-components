import { LineItem, SpeculatedLineItemsResponse } from "../../types/lineItem";
import { format } from "date-fns";

type OrderBreakdownLineItemsProps = {
  speculatedLineItemsData: SpeculatedLineItemsResponse;
  includeFor: ("customer" | "provider")[];
};

function formatMoney({ amount, currency }: LineItem["unitPrice"]): string {
  const value = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(value)) {
    return "";
  }

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(value);
}

const Separator = () => {
  return (
    <div className="flex border-t border-border" />
  );
};

const formatDate = (date: string) => {
  return format(new Date(date), "MMM d, yyyy");
};

function bearsProvider(lineItem: LineItem): boolean {
  return lineItem.bears === "provider" || lineItem.type === "provider_platform_fee";
}

function lineAmount(lineItem: LineItem): number {
  const amount = Number(lineItem.lineTotal.amount);
  return bearsProvider(lineItem) ? -Math.abs(amount) : amount;
}

const OrderBreakdownLineItems = ({ speculatedLineItemsData, includeFor }: OrderBreakdownLineItemsProps) => {
  const providerView = includeFor.length === 1 && includeFor[0] === "provider";
  const lineItems = speculatedLineItemsData.lineItems;
  const filteredLineItems = lineItems.filter((lineItem) =>
    includeFor.some((include) => lineItem.includeFor.includes(include)) &&
    Number(lineItem.lineTotal.amount) > 0 &&
    (!providerView || lineItem.type === "booking_slot" || bearsProvider(lineItem)),
  );
  const slotLineItems = filteredLineItems.filter((lineItem) => lineItem.type === "booking_slot");
  const otherLineItems = filteredLineItems.filter((lineItem) => lineItem.type !== "booking_slot");
  const providerPayout = filteredLineItems.reduce(
    (sum, lineItem) => sum + lineAmount(lineItem),
    0,
  );
  const total = providerView
    ? speculatedLineItemsData.payOutTotal ?? {
        amount: providerPayout,
        currency:
          slotLineItems[0]?.lineTotal.currency ??
          speculatedLineItemsData.payInTotal.currency,
      }
    : speculatedLineItemsData.payInTotal;
  return (
    <div className="space-y-2 rounded-lg bg-muted/60 px-3 py-3 text-sm">
      <h3 className="font-medium text-lg mb-7">Order breakdown</h3>
      {slotLineItems.map((lineItem) => (
        <div
          key={lineItem.code}
          className="flex items-start justify-between gap-3"
        >
          <div>
            <p className="font-medium capitalize">
              Booking slot
            </p>
            {lineItem.metadata?.date &&
            lineItem.metadata.start &&
            lineItem.metadata.end ? (
              <p className="text-muted-foreground">
                Court {lineItem.metadata.courtName} · {formatDate(lineItem.metadata.date)} · {lineItem.metadata.start} – {lineItem.metadata.end}
              </p>
            ) : null}
          </div>
          <p className="font-medium">{formatMoney(lineItem.lineTotal)}</p>
        </div>
      ))}
      <Separator />
      {otherLineItems.map((lineItem) => (
        <div
          key={lineItem.code}
          className="flex items-start justify-between gap-3"
        >
          <p className="font-medium">{lineItem.label}</p>
          <p className="font-medium">
            {formatMoney({
              amount: lineAmount(lineItem),
              currency: lineItem.lineTotal.currency,
            })}
          </p>
        </div>
      ))}
      <Separator />
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium">{providerView ? "You receive" : "Total"}</p>
        <p className="font-medium">{formatMoney(total)}</p>
      </div>
    </div>
  );
};

export default OrderBreakdownLineItems;
