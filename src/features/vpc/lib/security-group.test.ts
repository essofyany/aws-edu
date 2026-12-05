import { describe, expect, it } from "vitest";
import { type InboundRule, sgAllows } from "./security-group";

const web: InboundRule[] = [
  { port: 443, source: { cidr: "0.0.0.0/0" } },
  { port: 22, source: { cidr: "203.0.113.7/32" } },
];
const db: InboundRule[] = [{ port: 5432, source: { group: "sg-web" } }];

describe("sgAllows", () => {
  it("denies everything when there are no rules", () => {
    expect(sgAllows([], { port: 443, fromIp: "1.2.3.4" })).toBeUndefined();
  });

  it("allows a port open to the world", () => {
    expect(sgAllows(web, { port: 443, fromIp: "198.51.100.9" })).toBe(web[0]);
  });

  it("checks the source address range", () => {
    expect(sgAllows(web, { port: 22, fromIp: "203.0.113.7" })).toBe(web[1]);
    expect(sgAllows(web, { port: 22, fromIp: "198.51.100.9" })).toBeUndefined();
  });

  it("allows traffic from members of a referenced security group", () => {
    expect(
      sgAllows(db, { port: 5432, fromIp: "10.0.1.10", fromGroups: ["sg-web"] }),
    ).toBe(db[0]);
    expect(
      sgAllows(db, { port: 5432, fromIp: "198.51.100.9" }),
    ).toBeUndefined();
  });

  it("does not allow other ports", () => {
    expect(
      sgAllows(db, { port: 22, fromIp: "10.0.1.10", fromGroups: ["sg-web"] }),
    ).toBeUndefined();
  });
});
