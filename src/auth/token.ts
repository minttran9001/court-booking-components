import type { Profile } from "../types/profile";

type AccessTokenPayload = {
  exp?: number;
  user_id?: number;
};

export function encodeUserHeader(user: Profile | null): string {
  return user ? encodeURIComponent(JSON.stringify(user)) : "null";
}

export function decodeUserHeader(value: string | null): Profile | null {
  if (!value || value === "null") return null;
  try {
    return JSON.parse(decodeURIComponent(value)) as Profile;
  } catch {
    return null;
  }
}

export function decodeAccessToken(token: string): AccessTokenPayload | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(
      base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="),
    );
    return JSON.parse(json) as AccessTokenPayload;
  } catch {
    return null;
  }
}

export function isAccessTokenValid(token: string): boolean {
  const payload = decodeAccessToken(token);
  if (!payload?.exp) return false;
  return payload.exp * 1000 > Date.now();
}

/** Stub user for client navigations. Profile fields are filled on a full page load. */
export function userFromAccessToken(token: string): Profile | null {
  if (!isAccessTokenValid(token)) return null;
  const payload = decodeAccessToken(token);
  if (!payload?.user_id) return null;
  return {
    id: payload.user_id,
    email: "",
    avatar: null,
    name: "",
    phoneNumber: "",
    address: "",
    dateOfBirth: null,
  };
}
