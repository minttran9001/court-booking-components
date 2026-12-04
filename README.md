# @minttran.9002/court-booking-components

Shared domain code and UI for the court booking apps: the booking site (`web-app`) and the host dashboard (`host-app`). Anything both apps can use lives here: types, constants, utils, API helpers, form schemas, hooks, the shadcn-style UI kit, presentational domain components, and the Tailwind theme.

Screens that read the Redux store or call app routes stay in the app. Components here only render the props they get.

## Entry points

There is no root import. Import from a subpath:

| Subpath | Contents |
| --- | --- |
| `/types` | Profile, money, transaction, line item, court center, chat, auth, location types |
| `/constants` | Cookie and header names, booking groups, payment statuses |
| `/utils` | `cn`, money and date formatting, booking series, slots, chat helpers, RTK entity adapters, routing, location service |
| `/api` | API resource envelope and error parsing |
| `/auth` | JWT helpers and login redirect helpers |
| `/schemas` | Zod form schemas |
| `/hooks` | `useDebounce`, `useVirtualizer`, `useFormField` |
| `/ui` | UI kit, form fields, `NamedLink`, `AutocompleteLocationInput`, `LocationMap`, `UserGeoCoordinatesProvider`, `SharedUiProvider` |
| `/components` | Presentational domain components (order breakdown, chat) |
| `/theme.css` | Theme tokens and base styles |

API include params, page-level components, and wizard constants stay in each app, because they change with that app's screens.

React, Next, and the UI libraries are peer dependencies. Each app installs them at the same versions as this package's `devDependencies`.

## Using it in an app

Each app imports the package in one place per category, so a rename only touches those files:

```text
src/shared/types.ts       -> /types
src/shared/utils.ts       -> /utils, /constants, /api, /auth
src/shared/schemas.ts     -> /schemas
src/shared/hooks.ts       -> /hooks
src/shared/ui.ts          -> /ui
src/shared/components.ts  -> /components and SharedUiProvider
src/app/globals.css       -> /theme.css
```

Everything else imports from `@/shared/*`. ESLint `no-restricted-imports` rejects the package name outside `src/shared`.

`globals.css` loads the theme and points Tailwind at the compiled package so its class names are generated:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@minttran.9002/court-booking-components/theme.css";
@source "../../node_modules/@minttran.9002/court-booking-components/dist";
```

### SharedUiProvider

Components that link, show media, search locations, or draw maps read app settings from `SharedUiProvider`. Wrap the root layout in a client component:

```tsx
"use client";

import Link from "next/link";
import { locationService } from "@/lib/location";
import { SharedUiProvider } from "@/shared/components";

export function AppSharedUiProvider({ children }: { children: React.ReactNode }) {
  return (
    <SharedUiProvider
      linkComponent={Link}
      locationService={locationService}
      resolveMediaUrl={(path) => path}
    >
      {children}
    </SharedUiProvider>
  );
}
```

Every prop is optional. Links fall back to `<a>`, media URLs pass through, and without a location service `AutocompleteLocationInput` shows "Location search is not configured." and `LocationMap` shows a placeholder.

### Routing and NamedLink

Each app owns its route table. Bind the helpers and `NamedLink` to it once:

```ts
// src/lib/routeConfiguration.ts
import { createRouting } from "@/shared/utils";

export const routeConfiguration = { HomePage: "/", ListingPage: "/listings/:id" } as const;
export const { pathByRouteName, routeNameByPath } = createRouting(routeConfiguration);

// src/components/NamedLink.tsx
import { routeConfiguration } from "@/lib/routeConfiguration";
import { createNamedLink } from "@/shared/ui";

export const NamedLink = createNamedLink(routeConfiguration);
```

`name` is then type-checked against that app's routes: `<NamedLink name="ListingPage" params={{ id: 3 }}>`. The unbound `NamedLink` from `/ui` takes a `routeConfiguration` prop instead.

### Location service

Components and app code only use the `LocationService` interface (`searchLocations`, `staticMapUrl`). The maps vendor is picked in one place:

```ts
// src/lib/location.ts
import { createLocationService } from "@/shared/utils";

export const locationService = createLocationService({
  provider: "mapbox",
  accessToken: env.NEXT_PUBLIC_MAPBOX_TOKEN,
});
```

To add a vendor such as Google Maps, add `src/utils/location/providers/google.ts` exporting `createService(accessToken): LocationService`, register it in `createLocationService.ts`, then change `provider` and the token in each app. Files under `providers/` are left out of the barrels.

Modules that use hooks or client-only libraries must start with `"use client"`. Server components import the barrels, so a module without the directive breaks `next build`.

## Scripts

```bash
npm install
npm test
npm run build
```

`npm install` builds `dist/` through the `prepare` script.

## Use it before it is on npm

From `web-app` or `host-app`:

```json
"@minttran.9002/court-booking-components": "file:../../court-booking-components"
```

Both apps set `install-links=true` in `.npmrc`, so npm copies the package into `node_modules` instead of symlinking it. That keeps a single copy of React and lets Turbopack bundle it without widening the workspace root.

npm does not recopy the package while its version is unchanged. After editing the package, run `npm run build` here, then in each app:

```bash
npm run refresh:shared
```

The `file:` path only exists on this machine. Docker and CI builds of either app cannot see the sibling folder, so they need a published version.

## Publish later

```bash
npm login
npm publish --access public
```

Then depend on the version, for example `"@minttran.9002/court-booking-components": "0.1.1"`, and remove `.npmrc` from the apps. The package name is scoped to the npm user `minttran.9002`. To rename it, change `name` here and the files listed under "Using it in an app".

Repository: https://github.com/minttran9001/court-booking-components
