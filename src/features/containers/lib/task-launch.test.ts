import { describe, expect, it } from "vitest";
import { HEALTHY_SETUP, launchTask, type TaskSetup } from "./task-launch";

const setup = (patch: Partial<TaskSetup> = {}): TaskSetup => ({
  ...HEALTHY_SETUP,
  ...patch,
});
const failedAt = (r: ReturnType<typeof launchTask>) =>
  r.checks.find((c) => !c.ok)?.id;

describe("launchTask", () => {
  it("runs when everything is in place", () => {
    const r = launchTask(setup());
    expect(r.running).toBe(true);
    expect(r.error).toBeNull();
    expect(r.checks).toHaveLength(7);
  });

  it("stops at the first thing that is missing, in start-up order", () => {
    const r = launchTask(setup({ imageExists: false, healthy: false }));
    expect(r.running).toBe(false);
    expect(failedAt(r)).toBe("image");
    expect(r.checks.at(-1)?.ok).toBe(false);
  });

  it("cannot pull without an execution role or a route to the registry", () => {
    expect(failedAt(launchTask(setup({ executionRole: false })))).toBe("role");
    expect(failedAt(launchTask(setup({ registryReachable: false })))).toBe(
      "network",
    );
    expect(launchTask(setup({ executionRole: false })).error).toContain(
      "CannotPullContainerError",
    );
  });

  it("reports the real reason a started container died", () => {
    expect(launchTask(setup({ archMatches: false })).error).toContain(
      "exec format error",
    );
    expect(launchTask(setup({ processStaysUp: false })).error).toContain(
      "Essential container",
    );
    expect(launchTask(setup({ memoryEnough: false })).error).toContain(
      "OutOfMemoryError",
    );
  });

  it("is replaced by the service when the load balancer finds it unhealthy", () => {
    const r = launchTask(setup({ healthy: false }));
    expect(failedAt(r)).toBe("health");
    expect(r.error).toContain("ELB health checks");
  });
});
