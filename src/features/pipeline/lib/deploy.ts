export interface DeploySetup {
  /** Do the new tasks start and pass their health checks? */
  healthy: boolean;
  circuitBreaker: boolean;
  /** The breaker's rollback option. */
  rollback: boolean;
  /** Is there an earlier completed deployment to go back to? */
  hasPrevious: boolean;
}

export interface DeployOutcome {
  result: "completed" | "rolled-back" | "failed" | "stuck";
  /** Which version answers users when the dust settles. */
  serving: "new" | "old" | "nothing";
}

/** How a rolling deployment ends. */
export function deployOutcome(setup: DeploySetup): DeployOutcome {
  if (setup.healthy) return { result: "completed", serving: "new" };
  // A rolling update keeps the old tasks until new ones are healthy.
  const serving = setup.hasPrevious ? "old" : "nothing";
  if (!setup.circuitBreaker) return { result: "stuck", serving };
  return {
    result: setup.rollback && setup.hasPrevious ? "rolled-back" : "failed",
    serving,
  };
}

/** Failed tasks the breaker tolerates by default: half the desired count, between 3 and 200. */
export function breakerThreshold(desiredCount: number): number {
  return Math.min(200, Math.max(3, Math.ceil(desiredCount * 0.5)));
}
