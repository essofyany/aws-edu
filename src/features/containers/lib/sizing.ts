/** CPU sizes Fargate sells, in CPU units (1024 = 1 vCPU). */
export const FARGATE_CPU = [256, 512, 1024, 2048, 4096, 8192, 16384] as const;

const range = (from: number, to: number, step = 1): number[] =>
  Array.from(
    { length: Math.floor((to - from) / step) + 1 },
    (_, i) => from + i * step,
  );

const MEMORY_GB: Record<number, number[]> = {
  256: [0.5, 1, 2],
  512: range(1, 4),
  1024: range(2, 8),
  2048: range(4, 16),
  4096: range(8, 30),
  8192: range(16, 60, 4),
  16384: range(32, 120, 8),
};

/** Memory sizes (GB) that go with a CPU size. */
export function memoryOptions(cpu: number): number[] {
  return MEMORY_GB[cpu] ?? [];
}

export function isValidFargateSize(cpu: number, memoryGb: number): boolean {
  return memoryOptions(cpu).includes(memoryGb);
}

export interface DeploymentStep {
  action: "start" | "stop";
  count: number;
  /** Tasks on the old and the new version after this step. */
  old: number;
  fresh: number;
}

export interface Deployment {
  steps: DeploymentStep[];
  stuck: boolean;
  peak: number;
  lowest: number;
}

/**
 * A rolling update: start new tasks while staying under maximumPercent,
 * stop old ones while staying at or above minimumHealthyPercent.
 */
export function rollingDeployment(
  desired: number,
  minHealthyPct: number,
  maxPct: number,
): Deployment {
  const ceiling = Math.floor((desired * maxPct) / 100);
  const floor = Math.ceil((desired * minHealthyPct) / 100);
  const steps: DeploymentStep[] = [];
  let old = desired;
  let fresh = 0;
  let peak = desired;
  let lowest = desired;

  while (old > 0 || fresh < desired) {
    const start = Math.min(ceiling - (old + fresh), desired - fresh);
    if (start > 0) {
      fresh += start;
      steps.push({ action: "start", count: start, old, fresh });
      peak = Math.max(peak, old + fresh);
    }
    const stop = Math.min(old, old + fresh - floor);
    if (stop > 0) {
      old -= stop;
      steps.push({ action: "stop", count: stop, old, fresh });
      lowest = Math.min(lowest, old + fresh);
    }
    // No room to add and none to remove: the deployment can never progress.
    if (start <= 0 && stop <= 0) return { steps, stuck: true, peak, lowest };
  }
  return { steps, stuck: false, peak, lowest };
}

export interface CapacityStrategy {
  /** Tasks that must run on regular Fargate before any weighting applies. */
  base: number;
  onDemandWeight: number;
  spotWeight: number;
}

/** How a capacity provider strategy spreads tasks over Fargate and Fargate Spot. */
export function distributeTasks(
  count: number,
  strategy: CapacityStrategy,
): { onDemand: number; spot: number } {
  const base = Math.min(count, strategy.base);
  const rest = count - base;
  const total = strategy.onDemandWeight + strategy.spotWeight;
  const spot =
    total === 0 ? 0 : Math.floor((rest * strategy.spotWeight) / total);
  return { onDemand: count - spot, spot };
}
