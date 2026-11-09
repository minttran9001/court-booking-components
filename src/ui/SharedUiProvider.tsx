"use client";

import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
} from "react";

import type { LocationService } from "../types/location";

export type SharedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children?: ReactNode;
  /** Router hints for `linkComponent`; the plain `<a>` fallback ignores them. */
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
};

export type SharedUiConfig = {
  /** Rendered for every in-app link. Pass `next/link` from a Next.js app. */
  linkComponent: ComponentType<SharedLinkProps>;
  /** Location search and maps are disabled when this is empty. Build it with `createLocationService`. */
  locationService?: LocationService | null;
  /** Turns a stored media path into a URL the browser can load. */
  resolveMediaUrl: (path: string | null | undefined) => string | null;
};

function PlainLink({ prefetch: _prefetch, replace: _replace, scroll: _scroll, ...props }: SharedLinkProps) {
  return <a {...props} />;
}

const defaultConfig: SharedUiConfig = {
  linkComponent: PlainLink,
  locationService: null,
  resolveMediaUrl: (path) => path ?? null,
};

const SharedUiContext = createContext<SharedUiConfig>(defaultConfig);

export function SharedUiProvider({
  children,
  ...config
}: Partial<SharedUiConfig> & { children: ReactNode }) {
  const parent = useContext(SharedUiContext);
  return (
    <SharedUiContext.Provider value={{ ...parent, ...stripUndefined(config) }}>
      {children}
    </SharedUiContext.Provider>
  );
}

export function useSharedUi(): SharedUiConfig {
  return useContext(SharedUiContext);
}

export function SharedLink(props: SharedLinkProps) {
  const { linkComponent: LinkComponent } = useSharedUi();
  return <LinkComponent {...props} />;
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;
}
