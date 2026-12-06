import { globMatch } from "@/features/iam/lib/policy-engine";

export interface Behavior {
  /** Path pattern. `*` is any run of characters, `?` exactly one. */
  pattern: string;
  origin: string;
}

/**
 * The behavior that handles a path. Behaviors are tried in their listed
 * order and the first match wins; the default `*` sits last and catches the rest.
 */
export function matchBehavior<T extends Behavior>(
  behaviors: readonly T[],
  path: string,
): T | undefined {
  // A pattern may be written with or without its leading slash.
  const strip = (s: string) => s.replace(/^\//, "");
  return behaviors.find((b) => globMatch(strip(b.pattern), strip(path)));
}
