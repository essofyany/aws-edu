export interface ViewerRequest {
  path: string;
  /** Raw query string, such as `page=1&utm=mail`. */
  query: string;
  /** Accept-Language header. */
  language: string;
  /** A session cookie, different for every visitor. */
  cookie: string;
}

export interface KeyPolicy {
  /** Which query strings are part of the cache key: none, all, or only `page`. */
  query: "none" | "all" | "page";
  language: boolean;
  cookie: boolean;
}

/** The identity of a cached object. Two requests share a copy only if their keys are equal. */
export function cacheKey(request: ViewerRequest, policy: KeyPolicy): string {
  const parts = [request.path];
  if (policy.query === "all") parts.push(request.query);
  if (policy.query === "page") {
    parts.push(new URLSearchParams(request.query).get("page") ?? "");
  }
  if (policy.language) parts.push(request.language);
  if (policy.cookie) parts.push(request.cookie);
  return parts.join("|");
}

/** Send requests through an empty cache, in order. */
export function replay(
  requests: readonly ViewerRequest[],
  policy: KeyPolicy,
): { entries: number; hits: number; misses: number } {
  const seen = new Set<string>();
  let hits = 0;
  for (const request of requests) {
    const key = cacheKey(request, policy);
    if (seen.has(key)) hits += 1;
    else seen.add(key);
  }
  return { entries: seen.size, hits, misses: requests.length - hits };
}

export interface TtlPolicy {
  min: number;
  def: number;
  max: number;
}

/** Seconds CloudFront keeps an object, from the cache policy and the origin's Cache-Control. */
export function effectiveTtl(
  policy: TtlPolicy,
  origin: { maxAge?: number; noStore?: boolean },
): number {
  // no-store, no-cache and private are honoured only when the minimum is 0.
  if (origin.noStore) return policy.min;
  if (origin.maxAge !== undefined)
    return Math.min(policy.max, Math.max(policy.min, origin.maxAge));
  return Math.max(policy.min, policy.def);
}

export interface Situation {
  viaCloudFront: boolean;
  bucketPrivate: boolean;
  /** Does the behavior cache at all? */
  cacheable: boolean;
  /** Does this particular edge location hold a copy? */
  cachedHere: boolean;
  /** Seconds since the copy was fetched. */
  age: number;
  ttl: number;
}

export function whoAnswers(s: Situation): "edge" | "origin" | "blocked" {
  if (!s.viaCloudFront) return s.bucketPrivate ? "blocked" : "origin";
  return s.cacheable && s.cachedHere && s.age < s.ttl ? "edge" : "origin";
}
