import { describe, expect, it } from "vitest";
import {
  BREAK_EVEN_HOURS,
  cheapestSteady,
  desiredCapacity,
  relativeCost,
  utilization,
} from "./capacity";

describe("relativeCost", () => {
  it("scales on-demand and spot with hours, but not a commitment", () => {
    expect(relativeCost(24)).toEqual({
      onDemand: 100,
      savingsPlan: 60,
      spot: 30,
    });
    expect(relativeCost(12)).toEqual({
      onDemand: 50,
      savingsPlan: 60,
      spot: 15,
    });
  });
});

describe("cheapestSteady", () => {
  it("prefers on-demand for a server that is mostly off", () => {
    expect(cheapestSteady(8)).toBe("onDemand");
  });

  it("prefers a commitment once the server runs most of the day", () => {
    expect(BREAK_EVEN_HOURS).toBeCloseTo(14.4);
    expect(cheapestSteady(15)).toBe("savingsPlan");
    expect(cheapestSteady(24)).toBe("savingsPlan");
  });
});

describe("desiredCapacity", () => {
  const policy = { perInstance: 100, target: 0.7, min: 2, max: 8 };

  it("never goes below the minimum", () => {
    expect(desiredCapacity(0, policy)).toBe(2);
    expect(desiredCapacity(100, policy)).toBe(2);
  });

  it("adds instances to keep each one near the target", () => {
    expect(desiredCapacity(350, policy)).toBe(5);
    expect(desiredCapacity(420, policy)).toBe(6);
  });

  it("stops at the maximum", () => {
    expect(desiredCapacity(5000, policy)).toBe(8);
  });
});

describe("utilization", () => {
  it("is load divided by total capacity, and can exceed 1", () => {
    expect(utilization(100, 2, 100)).toBe(0.5);
    expect(utilization(500, 2, 100)).toBe(2.5);
  });
});
