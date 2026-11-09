export type RouteConfiguration = Readonly<Record<string, string>>;

export type RouteParams = Record<string, string | number>;

export type RouteSearchParams =
  | string
  | Record<string, string | number | null | undefined>;

export function buildRoutePath<R extends RouteConfiguration>(
  routeConfiguration: R,
  name: keyof R & string,
  params?: RouteParams,
  searchParams?: RouteSearchParams,
): string {
  const path = routeConfiguration[name].replace(
    /:([A-Za-z0-9_]+)/g,
    (_, key: string) => {
      const value = params?.[key];
      if (value == null || value === "") {
        throw new Error(`Route ${name} is missing param "${key}".`);
      }
      return encodeURIComponent(String(value));
    },
  );

  if (searchParams == null || searchParams === "") {
    return path;
  }

  if (typeof searchParams === "string") {
    const query = searchParams.replace(/^\?/, "");
    return query ? `${path}?${query}` : path;
  }

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value == null || value === "") continue;
    query.set(key, String(value));
  }
  const rendered = query.toString();
  return rendered ? `${path}?${rendered}` : path;
}

/**
 * Resolve a pathname to its route name. Static routes win over param routes,
 * so "/listings/create" matches a "/listings/create" route before "/listings/:id".
 */
export function matchRouteName<R extends RouteConfiguration>(
  routeConfiguration: R,
  pathname: string,
): (keyof R & string) | null {
  const entries = Object.entries(routeConfiguration) as [keyof R & string, string][];

  const exact = entries.find(([, route]) => route === pathname);
  if (exact) return exact[0];

  const param = entries.find(
    ([, route]) =>
      route.includes(":") &&
      new RegExp(`^${route.replace(/:\w+/g, "[^/]+")}$`).test(pathname),
  );
  return param ? param[0] : null;
}

export function createRouting<R extends RouteConfiguration>(routeConfiguration: R) {
  return {
    pathByRouteName: (
      name: keyof R & string,
      params?: RouteParams,
      searchParams?: RouteSearchParams,
    ) => buildRoutePath(routeConfiguration, name, params, searchParams),
    routeNameByPath: (pathname: string) => matchRouteName(routeConfiguration, pathname),
  };
}
