import { describe, expect, it } from "vitest";
import {
  distributeTasks,
  FARGATE_CPU,
  isValidFargateSize,
  memoryOptions,
  rollingDeployment,
} from "./sizing";

describe("Fargate task sizes", () => {
  it("offers seven CPU sizes", () => {
    expect(FARGATE_CPU).toEqual([256, 512, 1024, 2048, 4096, 8192, 16384]);
  });

  it("ties the memory choices to the CPU", () => {
    expect(memoryOptions(256)).toEqual([0.5, 1, 2]);
    expect(memoryOptions(512)).toEqual([1, 2, 3, 4]);
    expect(memoryOptions(1024)).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(memoryOptions(8192).slice(0, 3)).toEqual([16, 20, 24]);
    expect(memoryOptions(16384).at(-1)).toBe(120);
  });

  it("rejects combinations Fargate does not sell", () => {
    expect(isValidFargateSize(256, 2)).toBe(true);
    expect(isValidFargateSize(256, 4)).toBe(false);
    expect(isValidFargateSize(300, 1)).toBe(false);
  });
});

describe("rollingDeployment", () => {
  it("starts everything new first when it may double up", () => {
    const d = rollingDeployment(4, 100, 200);
    expect(d.stuck).toBe(false);
    expect(d.steps.map((s) => `${s.action} ${s.count}`)).toEqual([
      "start 4",
      "stop 4",
    ]);
    expect(d.peak).toBe(8);
    expect(d.lowest).toBe(4);
  });

  it("swaps in halves when it may not exceed the desired count", () => {
    const d = rollingDeployment(4, 50, 100);
    expect(d.steps.map((s) => `${s.action} ${s.count}`)).toEqual([
      "stop 2",
      "start 2",
      "stop 2",
      "start 2",
    ]);
    expect(d.peak).toBe(4);
    expect(d.lowest).toBe(2);
  });

  it("ends with only new tasks", () => {
    const last = rollingDeployment(4, 100, 150).steps.at(-1);
    expect(last).toMatchObject({ old: 0, fresh: 4 });
  });

  it("cannot move when there is no room either way", () => {
    const d = rollingDeployment(4, 100, 100);
    expect(d.stuck).toBe(true);
    expect(d.steps).toEqual([]);
  });
});

describe("distributeTasks", () => {
  it("fills the base first, then splits the rest by weight", () => {
    expect(
      distributeTasks(10, { base: 2, onDemandWeight: 1, spotWeight: 3 }),
    ).toEqual({
      onDemand: 4,
      spot: 6,
    });
  });

  it("puts everything on demand when the count is within the base", () => {
    expect(
      distributeTasks(1, { base: 2, onDemandWeight: 0, spotWeight: 1 }),
    ).toEqual({
      onDemand: 1,
      spot: 0,
    });
  });

  it("can run everything beyond the base on Spot", () => {
    expect(
      distributeTasks(6, { base: 1, onDemandWeight: 0, spotWeight: 1 }),
    ).toEqual({
      onDemand: 1,
      spot: 5,
    });
  });

  it("uses no Spot when its weight is zero", () => {
    expect(
      distributeTasks(6, { base: 0, onDemandWeight: 1, spotWeight: 0 }).spot,
    ).toBe(0);
  });
});
