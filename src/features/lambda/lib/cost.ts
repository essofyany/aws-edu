/** On-demand list prices, x86, US East. Check the pricing page for your Region. */
export const PRICE = {
  perGbSecond: 0.0000166667,
  perMillionRequests: 0.2,
  freeGbSeconds: 400_000,
  freeRequests: 1_000_000,
} as const;

/** Roughly what one small always-on Fargate task (0.25 vCPU, 0.5 GB) costs a month. Illustrative. */
export const FARGATE_SMALL_MONTHLY = 9;

export interface Usage {
  memoryMb: number;
  /** Billed duration per invocation. */
  ms: number;
  /** Invocations a month. */
  invocations: number;
  freeTier: boolean;
}

/** Monthly bill in dollars: memory × time, plus a fee per request. */
export function lambdaMonthly(usage: Usage): number {
  const gbSeconds =
    (usage.memoryMb / 1024) * (usage.ms / 1000) * usage.invocations;
  const billableGbSeconds = Math.max(
    0,
    gbSeconds - (usage.freeTier ? PRICE.freeGbSeconds : 0),
  );
  const billableRequests = Math.max(
    0,
    usage.invocations - (usage.freeTier ? PRICE.freeRequests : 0),
  );
  return (
    billableGbSeconds * PRICE.perGbSecond +
    (billableRequests / 1_000_000) * PRICE.perMillionRequests
  );
}

export function cheaperOption(
  lambda: number,
  container: number,
): "lambda" | "container" {
  return lambda <= container ? "lambda" : "container";
}
