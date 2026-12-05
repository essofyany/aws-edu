import { describe, expect, it } from "vitest";
import { DEFAULT_NETWORK, type NetworkConfig, trace } from "./packet-trace";

const net = (patch: Partial<NetworkConfig> = {}): NetworkConfig => ({
  ...DEFAULT_NETWORK,
  ...patch,
});
const failedAt = (r: ReturnType<typeof trace>) => r.hops.find((h) => !h.ok)?.id;

describe("trace", () => {
  it("delivers an internet user to the web server on a healthy network", () => {
    const r = trace(net(), "internet", "web");
    expect(r.reached).toBe(true);
    expect(r.hops.every((h) => h.ok)).toBe(true);
  });

  it("stops at the first failing hop and reports nothing after it", () => {
    const r = trace(net({ igwAttached: false }), "internet", "web");
    expect(r.reached).toBe(false);
    expect(failedAt(r)).toBe("igw");
    expect(r.hops.at(-1)?.ok).toBe(false);
  });

  it("needs a public IP, a route to the IGW and an open security group", () => {
    expect(
      failedAt(trace(net({ webHasPublicIp: false }), "internet", "web")),
    ).toBe("public-ip");
    expect(
      failedAt(trace(net({ publicRouteToIgw: false }), "internet", "web")),
    ).toBe("public-route");
    expect(
      failedAt(trace(net({ webSgAllowsHttps: false }), "internet", "web")),
    ).toBe("sg");
  });

  it("never lets the internet start a connection to a private instance", () => {
    expect(trace(net(), "internet", "db").reached).toBe(false);
    expect(failedAt(trace(net(), "internet", "app"))).toBe("public-ip");
  });

  it("lets a private instance out through the NAT gateway", () => {
    expect(trace(net(), "app", "internet").reached).toBe(true);
    expect(
      failedAt(trace(net({ privateRouteToNat: false }), "app", "internet")),
    ).toBe("private-route");
    expect(failedAt(trace(net({ natGateway: false }), "app", "internet"))).toBe(
      "nat",
    );
    // The NAT gateway itself leaves through the public subnet and the IGW.
    expect(
      failedAt(trace(net({ publicRouteToIgw: false }), "db", "internet")),
    ).toBe("public-route");
    expect(
      failedAt(trace(net({ igwAttached: false }), "app", "internet")),
    ).toBe("igw");
  });

  it("lets the web server out directly through the IGW, with no NAT involved", () => {
    expect(
      trace(
        net({ natGateway: false, privateRouteToNat: false }),
        "web",
        "internet",
      ).reached,
    ).toBe(true);
  });

  it("routes inside the VPC locally and leaves the decision to security groups", () => {
    expect(trace(net(), "web", "app").reached).toBe(true);
    expect(trace(net(), "app", "db").reached).toBe(true);
    expect(failedAt(trace(net({ dbSgAllowsApp: false }), "app", "db"))).toBe(
      "sg",
    );
    // The database only trusts the app tier.
    expect(failedAt(trace(net(), "web", "db"))).toBe("sg");
    // Gateways are irrelevant for traffic that stays inside the VPC.
    expect(
      trace(net({ igwAttached: false, natGateway: false }), "app", "db")
        .reached,
    ).toBe(true);
  });
});
