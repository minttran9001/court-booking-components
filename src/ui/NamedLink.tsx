import {
  buildRoutePath,
  type RouteConfiguration,
  type RouteParams,
  type RouteSearchParams,
} from "../utils/routing";
import { SharedLink, type SharedLinkProps } from "./SharedUiProvider";

export type NamedLinkProps<R extends RouteConfiguration> = Omit<SharedLinkProps, "href"> & {
  name: keyof R & string;
  params?: RouteParams;
  searchParams?: RouteSearchParams;
};

export function NamedLink<R extends RouteConfiguration>({
  routeConfiguration,
  name,
  params,
  searchParams,
  ...props
}: NamedLinkProps<R> & { routeConfiguration: R }) {
  return (
    <SharedLink
      href={buildRoutePath(routeConfiguration, name, params, searchParams)}
      {...props}
    />
  );
}

/** Binds `NamedLink` to one app's route table so `name` is type-checked against it. */
export function createNamedLink<R extends RouteConfiguration>(routeConfiguration: R) {
  function BoundNamedLink(props: NamedLinkProps<R>) {
    return <NamedLink routeConfiguration={routeConfiguration} {...props} />;
  }
  return BoundNamedLink;
}
