import { expandAndUnwrap } from "./typedResource";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asRecords(payload: unknown): Record<string, unknown>[] {
  const value = expandAndUnwrap<unknown>(payload);
  if (Array.isArray(value)) return value.filter(isRecord);
  if (isRecord(value)) return [value];
  return [];
}

export { isRecord };
