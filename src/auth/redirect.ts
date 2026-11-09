export type LoginDestination =
  | { external: false; path: string }
  | { external: true; url: string };

const INTERNAL_HOME: LoginDestination = { external: false, path: "/" };

export function resolveLoginRedirect(
  redirect: string | null,
  hostAppUrl?: string,
): LoginDestination {
  if (!redirect) return INTERNAL_HOME;
  if (redirect.startsWith("/") && !redirect.startsWith("//")) {
    return { external: false, path: redirect };
  }
  if (!hostAppUrl) return INTERNAL_HOME;

  try {
    const target = new URL(redirect);
    const allowed = new URL(hostAppUrl);
    if (target.origin === allowed.origin) {
      return { external: true, url: target.toString() };
    }
  } catch {
    return INTERNAL_HOME;
  }

  return INTERNAL_HOME;
}
