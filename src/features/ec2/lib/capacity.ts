export type PricingModel = "onDemand" | "savingsPlan" | "spot";

// Illustrative discounts. Real ones depend on instance type, region and term.
const SAVINGS_PLAN_DISCOUNT = 0.4;
const SPOT_DISCOUNT = 0.7;
const round = (n: number) => Math.round(n * 10) / 10;

/** Cost per day, where an on-demand server running 24 hours costs 100. */
export function relativeCost(
  hoursPerDay: number,
): Record<PricingModel, number> {
  const share = hoursPerDay / 24;
  return {
    onDemand: round(100 * share),
    // A commitment is paid around the clock, whether the server runs or not.
    savingsPlan: round(100 * (1 - SAVINGS_PLAN_DISCOUNT)),
    spot: round(100 * share * (1 - SPOT_DISCOUNT)),
  };
}

export const BREAK_EVEN_HOURS = 24 * (1 - SAVINGS_PLAN_DISCOUNT);

/** Cheapest option that cannot be interrupted. */
export function cheapestSteady(
  hoursPerDay: number,
): Exclude<PricingModel, "spot"> {
  return hoursPerDay > BREAK_EVEN_HOURS ? "savingsPlan" : "onDemand";
}

export interface ScalingPolicy {
  /** Requests per second one instance can serve flat out. */
  perInstance: number;
  /** Share of that capacity the group aims to use, e.g. 0.7. */
  target: number;
  min: number;
  max: number;
}

export function desiredCapacity(load: number, policy: ScalingPolicy): number {
  const needed = Math.ceil(load / (policy.perInstance * policy.target));
  return Math.min(policy.max, Math.max(policy.min, needed));
}

export function utilization(
  load: number,
  instances: number,
  perInstance: number,
): number {
  return load / (instances * perInstance);
}
