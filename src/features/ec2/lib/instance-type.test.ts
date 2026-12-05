import { describe, expect, it } from "vitest";
import { parseInstanceType, sizeSpec } from "./instance-type";

describe("parseInstanceType", () => {
  it("splits family, generation, attributes and size", () => {
    expect(parseInstanceType("m7g.2xlarge")).toEqual({
      family: "m",
      generation: 7,
      attributes: ["g"],
      size: "2xlarge",
    });
  });

  it("handles no attributes and several attributes", () => {
    expect(parseInstanceType("t3.micro")?.attributes).toEqual([]);
    expect(parseInstanceType("c6id.large")?.attributes).toEqual(["i", "d"]);
  });

  it("rejects things that are not instance types", () => {
    expect(parseInstanceType("large")).toBeNull();
    expect(parseInstanceType("m7g")).toBeNull();
  });
});

describe("sizeSpec", () => {
  it("doubles with each size step", () => {
    expect(sizeSpec("m", "large")).toEqual({ vcpu: 2, memoryGiB: 8 });
    expect(sizeSpec("m", "xlarge")).toEqual({ vcpu: 4, memoryGiB: 16 });
    expect(sizeSpec("m", "2xlarge")).toEqual({ vcpu: 8, memoryGiB: 32 });
  });

  it("gives each family its own memory per vCPU", () => {
    expect(sizeSpec("c", "large")).toEqual({ vcpu: 2, memoryGiB: 4 });
    expect(sizeSpec("r", "large")).toEqual({ vcpu: 2, memoryGiB: 16 });
  });

  it("knows the small burstable sizes", () => {
    expect(sizeSpec("t", "micro")).toEqual({ vcpu: 2, memoryGiB: 1 });
    expect(sizeSpec("t", "medium")).toEqual({ vcpu: 2, memoryGiB: 4 });
  });

  it("returns null for a size the family does not have", () => {
    expect(sizeSpec("m", "micro")).toBeNull();
  });
});
