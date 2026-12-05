import { describe, expect, it } from "vitest";
import {
  CLASSES,
  classOnDay,
  recommendClass,
  relativeCostToDay,
} from "./storage-class";

describe("recommendClass", () => {
  const need = {
    access: "daily",
    retrieval: "instant",
    reproducible: false,
  } as const;

  it("keeps busy data in Standard", () => {
    expect(recommendClass(need)).toBe("standard");
  });

  it("lets AWS decide when the pattern is unknown", () => {
    expect(recommendClass({ ...need, access: "unknown" })).toBe(
      "intelligent-tiering",
    );
  });

  it("uses infrequent access for monthly reads, one zone if the data can be rebuilt", () => {
    expect(recommendClass({ ...need, access: "monthly" })).toBe("standard-ia");
    expect(
      recommendClass({ ...need, access: "monthly", reproducible: true }),
    ).toBe("onezone-ia");
  });

  it("picks the archive tier by how long you can wait", () => {
    expect(
      recommendClass({ ...need, access: "rarely", retrieval: "instant" }),
    ).toBe("glacier-ir");
    expect(
      recommendClass({ ...need, access: "rarely", retrieval: "minutes" }),
    ).toBe("glacier-flexible");
    expect(
      recommendClass({ ...need, access: "rarely", retrieval: "hours" }),
    ).toBe("deep-archive");
  });
});

describe("lifecycle", () => {
  const rules = { toIa: true, toGlacier: true, expire: true };

  it("moves an object down the tiers as it ages", () => {
    expect(classOnDay(rules, 0)).toBe("standard");
    expect(classOnDay(rules, 29)).toBe("standard");
    expect(classOnDay(rules, 30)).toBe("standard-ia");
    expect(classOnDay(rules, 90)).toBe("glacier-flexible");
    expect(classOnDay(rules, 365)).toBe("deleted");
  });

  it("stays put when no rule applies", () => {
    expect(
      classOnDay({ toIa: false, toGlacier: false, expire: false }, 400),
    ).toBe("standard");
    expect(
      classOnDay({ toIa: false, toGlacier: true, expire: false }, 100),
    ).toBe("glacier-flexible");
  });

  it("costs less over time with rules than without", () => {
    const none = { toIa: false, toGlacier: false, expire: false };
    expect(relativeCostToDay(none, 10)).toBe(10 * CLASSES.standard.relPrice);
    expect(relativeCostToDay(rules, 200)).toBeLessThan(
      relativeCostToDay(none, 200),
    );
    // Nothing more is charged after the object expires.
    expect(relativeCostToDay(rules, 400)).toBe(relativeCostToDay(rules, 365));
  });
});
