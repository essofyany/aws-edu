import { describe, expect, it } from "vitest";
import { type RoutingContext, resolveRouting } from "./routing";

const ctx = (patch: Partial<RoutingContext> = {}): RoutingContext => ({
  user: "europe",
  healthy: { ireland: true, virginia: true },
  irelandWeight: 80,
  ...patch,
});
const down = (which: "ireland" | "virginia") => ({
  healthy: { ireland: which !== "ireland", virginia: which !== "virginia" },
});

describe("resolveRouting", () => {
  it("simple: hands out every value and ignores health", () => {
    expect(resolveRouting("simple", ctx(down("ireland"))).shares).toEqual({
      ireland: 50,
      virginia: 50,
    });
  });

  it("weighted: splits by weight", () => {
    expect(resolveRouting("weighted", ctx()).shares).toEqual({
      ireland: 80,
      virginia: 20,
    });
  });

  it("weighted: sends everything to what is left when one side is down", () => {
    expect(resolveRouting("weighted", ctx(down("ireland"))).shares).toEqual({
      ireland: 0,
      virginia: 100,
    });
  });

  it("latency: picks the closest region for the user", () => {
    expect(
      resolveRouting("latency", ctx({ user: "europe" })).shares.ireland,
    ).toBe(100);
    expect(
      resolveRouting("latency", ctx({ user: "north-america" })).shares.virginia,
    ).toBe(100);
  });

  it("latency: falls back to the other region when the closest is down", () => {
    expect(
      resolveRouting("latency", ctx({ user: "europe", ...down("ireland") }))
        .shares.virginia,
    ).toBe(100);
  });

  it("failover: primary while healthy, secondary otherwise", () => {
    expect(
      resolveRouting("failover", ctx({ user: "north-america" })).shares.ireland,
    ).toBe(100);
    expect(
      resolveRouting("failover", ctx(down("ireland"))).shares.virginia,
    ).toBe(100);
  });

  it("geolocation: follows where the user is, with a default for everyone else", () => {
    expect(
      resolveRouting("geolocation", ctx({ user: "europe" })).shares.ireland,
    ).toBe(100);
    expect(
      resolveRouting("geolocation", ctx({ user: "south-america" })).shares
        .virginia,
    ).toBe(100);
  });

  it("fails open when everything is unhealthy", () => {
    const allDown = { healthy: { ireland: false, virginia: false } };
    expect(resolveRouting("failover", ctx(allDown)).shares.ireland).toBe(100);
    expect(resolveRouting("weighted", ctx(allDown)).shares).toEqual({
      ireland: 80,
      virginia: 20,
    });
  });
});
