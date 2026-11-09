export function appUrl(base: string, path: string): string {
  return new URL(path, base).toString();
}
