export const MARKETPLACE_TYPES = [
  "user",
  "conversation",
  "courtCenter",
  "message",
  "transaction",
] as const;

export type MarketplaceType = (typeof MARKETPLACE_TYPES)[number];

export type TypedResource<T = unknown> = {
  type: MarketplaceType;
  data: T;
};

export type AnyTypedResource<T = unknown> = {
  type: string;
  data: T;
};

export function isTypedResource(value: unknown): value is AnyTypedResource {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.type === "string" &&
    "data" in record &&
    !Array.isArray(value)
  );
}

export function isMarketplaceTypedResource(
  value: unknown,
): value is TypedResource {
  if (!isTypedResource(value)) return false;
  return MARKETPLACE_TYPES.includes(value.type as MarketplaceType);
}

type ResourceRef = { id: number | string; type: string };
type Relationship =
  | { data: ResourceRef | null }
  | { data: ResourceRef[] };

export function collectIncluded(value: unknown, acc: unknown[] = []): unknown[] {
  if (Array.isArray(value)) {
    for (const item of value) collectIncluded(item, acc);
    return acc;
  }
  if (!value || typeof value !== "object") return acc;
  const record = value as Record<string, unknown>;
  if (Array.isArray(record.included)) acc.push(...record.included);
  for (const [key, nested] of Object.entries(record)) {
    if (key === "included") continue;
    collectIncluded(nested, acc);
  }
  return acc;
}

function indexIncluded(
  included: unknown,
): Map<string, AnyTypedResource> {
  const map = new Map<string, AnyTypedResource>();
  if (!Array.isArray(included)) return map;
  for (const item of included) {
    if (!isTypedResource(item)) continue;
    const id = (item.data as { id?: number | string } | null)?.id;
    if (id == null) continue;
    map.set(`${item.type}:${id}`, item);
  }
  return map;
}

function resolveRef(
  ref: ResourceRef | null | undefined,
  byKey: Map<string, AnyTypedResource>,
): unknown {
  if (!ref) return null;
  const resource = byKey.get(`${ref.type}:${ref.id}`);
  if (!resource) return { id: ref.id };
  // Expand nested relationships before unwrap — unwrapDeep strips `relationships`.
  return expandNode(resource.data, byKey);
}

function expandRelationshipsOnObject(
  value: Record<string, unknown>,
  byKey: Map<string, AnyTypedResource>,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...value };
  const relationships = value.relationships as
    | Record<string, Relationship>
    | undefined;

  if (relationships && typeof relationships === "object") {
    for (const [name, rel] of Object.entries(relationships)) {
      if (!rel || typeof rel !== "object" || !("data" in rel)) continue;
      if (Array.isArray(rel.data)) {
        next[name] = rel.data.map((ref) => resolveRef(ref, byKey));
      } else {
        next[name] = resolveRef(rel.data, byKey);
      }
    }
  }

  // Nested list envelopes: { results: [...] }
  if (Array.isArray(next.results)) {
    next.results = next.results.map((item) => expandNode(item, byKey));
  }

  return next;
}

function expandNode(
  value: unknown,
  byKey: Map<string, AnyTypedResource>,
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => expandNode(item, byKey));
  }
  if (!value || typeof value !== "object") return value;
  // Date has no enumerable fields; spreading it yields {} and asDate({}) is epoch.
  if (value instanceof Date) return value;
  if (isTypedResource(value)) {
    return expandNode(value.data, byKey);
  }
  const expanded = expandRelationshipsOnObject(
    value as Record<string, unknown>,
    byKey,
  );
  const out: Record<string, unknown> = {};
  for (const [key, nested] of Object.entries(expanded)) {
    if (key === "relationships") continue;
    out[key] = expandNode(nested, byKey);
  }

  // Conversation members may live only in included; after expand they are
  // objects with userId + nested user from member.relationships.
  if (Array.isArray(out.members)) {
    out.members = out.members.map((member) => {
      if (!member || typeof member !== "object") return member;
      const m = member as Record<string, unknown>;
      if (m.user && typeof m.user === "object") return m;
      if (m.userId != null) {
        const user = byKey.get(`user:${m.userId}`);
        return {
          ...m,
          user: user ? unwrapDeep(user.data) : { id: m.userId },
        };
      }
      return m;
    });
  }

  if (out.lastMessageSender && typeof out.lastMessageSender === "object") {
    const sender = out.lastMessageSender as Record<string, unknown>;
    if (!sender.user && sender.userId != null) {
      const user = byKey.get(`user:${sender.userId}`);
      out.lastMessageSender = {
        ...sender,
        user: user ? unwrapDeep(user.data) : { id: sender.userId },
      };
    }
  }

  // Court center: keep ownerId while also exposing owner for existing UI.
  if (out.ownerId != null && out.owner == null) {
    const user = byKey.get(`user:${out.ownerId}`);
    out.owner = user ? unwrapDeep(user.data) : { id: out.ownerId };
  }

  // Message senderId → sender
  if (out.senderId != null && out.sender == null) {
    const user = byKey.get(`user:${out.senderId}`);
    out.sender = user ? unwrapDeep(user.data) : { id: out.senderId };
  }

  // Transaction customerId/providerId/courtId
  if (out.customerId != null && out.customer == null) {
    const user = byKey.get(`user:${out.customerId}`);
    out.customer = user ? unwrapDeep(user.data) : { id: out.customerId };
  }
  if (out.providerId != null && out.provider == null) {
    const user = byKey.get(`user:${out.providerId}`);
    out.provider = user ? unwrapDeep(user.data) : { id: out.providerId };
  }
  if (out.courtId != null && out.court == null) {
    const court = byKey.get(`court:${out.courtId}`);
    out.court = court ? unwrapDeep(court.data) : { id: out.courtId };
  }

  return out;
}

/**
 * Resolve Sharetribe-style `relationships` + top-level `included` into nested
 * objects the existing UI expects, then drop the envelope wrappers.
 */
export function expandAndUnwrap<T>(payload: unknown): T {
  if (!payload || typeof payload !== "object") {
    return unwrapDeep(payload) as T;
  }

  const byKey = indexIncluded(collectIncluded(payload));

  if (isTypedResource(payload)) {
    const expandedData = expandNode(payload.data, byKey);
    return unwrapDeep(expandedData) as T;
  }

  return unwrapDeep(expandNode(payload, byKey)) as T;
}

/** Expand one resource's `data` using a response-level `included` array. */
export function expandResourceData(
  data: unknown,
  included: unknown,
): unknown {
  return expandNode(data, indexIncluded(included));
}

/** Top-level `included` from a typed API envelope, if present. */
export function getIncludedFromPayload(payload: unknown): unknown {
  if (!payload || typeof payload !== "object") return undefined;
  return (payload as Record<string, unknown>).included;
}

export function unwrapDeep<T>(value: T): T {
  if (value instanceof Date) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => unwrapDeep(item)) as T;
  }
  if (isTypedResource(value)) {
    return unwrapDeep(value.data) as T;
  }
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as object)) {
      if (key === "included" || key === "relationships") continue;
      next[key] = unwrapDeep(nested);
    }
    return next as T;
  }
  return value;
}

export function collectTypedResources(
  value: unknown,
  acc: TypedResource[] = [],
): TypedResource[] {
  if (Array.isArray(value)) {
    for (const item of value) collectTypedResources(item, acc);
    return acc;
  }
  if (isMarketplaceTypedResource(value)) {
    acc.push(value);
    collectTypedResources(value.data, acc);
    return acc;
  }
  if (isTypedResource(value)) {
    // Non-marketplace types (image, court, member, …) still walk children.
    collectTypedResources(value.data, acc);
    return acc;
  }
  if (value && typeof value === "object") {
    for (const nested of Object.values(value as object)) {
      collectTypedResources(nested, acc);
    }
  }
  return acc;
}
