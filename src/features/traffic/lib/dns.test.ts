import { describe, expect, it } from "vitest";
import { certCovers, everyoneUpdated, recordOptions } from "./dns";

const pick = (apex: boolean, target: "ip" | "aws" | "domain") => {
  const options = recordOptions({ apex, target });
  return {
    best: options.find((o) => o.best)?.type ?? null,
    allowed: options.filter((o) => o.ok).map((o) => o.type),
  };
};

describe("recordOptions", () => {
  it("uses an A record for an IP address, apex or not", () => {
    expect(pick(true, "ip")).toEqual({ best: "A", allowed: ["A"] });
    expect(pick(false, "ip").best).toBe("A");
  });

  it("uses an alias for an AWS resource, and allows it at the apex", () => {
    expect(pick(true, "aws")).toEqual({ best: "Alias", allowed: ["Alias"] });
  });

  it("also allows a CNAME to an AWS resource on a subdomain, but prefers the alias", () => {
    expect(pick(false, "aws")).toEqual({
      best: "Alias",
      allowed: ["CNAME", "Alias"],
    });
  });

  it("uses a CNAME for another domain on a subdomain", () => {
    expect(pick(false, "domain")).toEqual({
      best: "CNAME",
      allowed: ["CNAME"],
    });
  });

  it("has no answer for another domain at the apex", () => {
    expect(pick(true, "domain")).toEqual({ best: null, allowed: [] });
  });

  it("always explains each option", () => {
    for (const o of recordOptions({ apex: true, target: "domain" })) {
      expect(o.why.length).toBeGreaterThan(15);
    }
  });
});

describe("everyoneUpdated", () => {
  it("is true only once the old answer's TTL has run out everywhere", () => {
    expect(everyoneUpdated(300, 299)).toBe(false);
    expect(everyoneUpdated(300, 300)).toBe(true);
  });
});

describe("certCovers", () => {
  const names = ["acme.example", "*.acme.example"];

  it("matches exact names", () => {
    expect(certCovers(names, "acme.example")).toBe("acme.example");
  });

  it("matches one level under a wildcard", () => {
    expect(certCovers(names, "api.acme.example")).toBe("*.acme.example");
    expect(certCovers(names, "API.Acme.Example")).toBe("*.acme.example");
  });

  it("does not stretch a wildcard over two levels", () => {
    expect(certCovers(names, "v2.api.acme.example")).toBeNull();
  });

  it("does not let a wildcard cover the bare domain", () => {
    expect(certCovers(["*.acme.example"], "acme.example")).toBeNull();
  });

  it("rejects other domains", () => {
    expect(certCovers(names, "acme.org")).toBeNull();
  });
});
