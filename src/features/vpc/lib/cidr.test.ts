import { describe, expect, it } from "vitest";
import {
  cidrInfo,
  intToIp,
  ipInCidr,
  ipToInt,
  matchRoute,
  type Route,
} from "./cidr";

describe("ip conversion", () => {
  it("round-trips dotted addresses", () => {
    expect(ipToInt("10.0.1.5")).toBe(167772421);
    expect(intToIp(167772421)).toBe("10.0.1.5");
    expect(intToIp(ipToInt("255.255.255.255"))).toBe("255.255.255.255");
  });
});

describe("cidrInfo", () => {
  it("describes a /16 VPC", () => {
    expect(cidrInfo("10.0.0.0/16")).toEqual({
      network: "10.0.0.0",
      prefix: 16,
      first: "10.0.0.0",
      last: "10.0.255.255",
      total: 65536,
      awsUsable: 65531,
    });
  });

  it("describes a /24 subnet: 256 addresses, 251 usable in AWS", () => {
    const info = cidrInfo("10.0.1.0/24");
    expect(info.last).toBe("10.0.1.255");
    expect(info.total).toBe(256);
    expect(info.awsUsable).toBe(251);
  });

  it("describes the smallest AWS subnet, a /28", () => {
    expect(cidrInfo("10.0.0.0/28")).toMatchObject({
      total: 16,
      awsUsable: 11,
      last: "10.0.0.15",
    });
  });

  it("snaps a host address down to its network address", () => {
    expect(cidrInfo("10.0.1.77/24").network).toBe("10.0.1.0");
  });

  it("handles /0 and /32", () => {
    expect(cidrInfo("0.0.0.0/0").total).toBe(4294967296);
    expect(cidrInfo("203.0.113.7/32")).toMatchObject({
      total: 1,
      first: "203.0.113.7",
    });
  });
});

describe("ipInCidr", () => {
  it("knows what is inside a block", () => {
    expect(ipInCidr("10.0.1.200", "10.0.1.0/24")).toBe(true);
    expect(ipInCidr("10.0.2.1", "10.0.1.0/24")).toBe(false);
    expect(ipInCidr("8.8.8.8", "0.0.0.0/0")).toBe(true);
  });
});

describe("matchRoute", () => {
  const routes: Route[] = [
    { destination: "10.0.0.0/16", target: "local" },
    { destination: "0.0.0.0/0", target: "igw-0a1b" },
    { destination: "10.1.0.0/16", target: "pcx-77aa" },
  ];

  it("prefers the most specific route (longest prefix)", () => {
    expect(matchRoute(routes, "10.0.2.15")?.target).toBe("local");
    expect(matchRoute(routes, "10.1.4.20")?.target).toBe("pcx-77aa");
  });

  it("falls back to the default route", () => {
    expect(matchRoute(routes, "142.250.1.1")?.target).toBe("igw-0a1b");
  });

  it("returns undefined when nothing matches", () => {
    expect(matchRoute([routes[0]], "142.250.1.1")).toBeUndefined();
  });
});
