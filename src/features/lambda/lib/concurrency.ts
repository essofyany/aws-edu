/** Environments busy at the same moment: arrival rate × time each request takes. */
export function concurrencyNeeded(
  requestsPerSecond: number,
  ms: number,
): number {
  return Math.ceil((requestsPerSecond * ms) / 1000);
}

/** Share of requests refused (HTTP 429) when the need exceeds the limit. */
export function throttledShare(needed: number, limit: number): number {
  return needed <= limit ? 0 : (needed - limit) / needed;
}
