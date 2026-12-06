import { describe, expect, it } from "vitest";
import { blastRadius, can } from "./access";
import { afterAzLoss } from "./availability";
import { canConnect } from "./network";
import { outcome } from "./reliability";
import { ALL_SAFEGUARDS, uncovered } from "./safeguards";
import { LINKS, neighbors, PARTS, partById } from "./system";

describe("system map", () => {
  it("only links parts that exist", () => {
    const ids = new Set(PARTS.map((p) => p.id));
    for (const link of LINKS) {
      expect(ids.has(link.from), link.from).toBe(true);
      expect(ids.has(link.to), link.to).toBe(true);
    }
  });

  it("gives every part at least one connection", () => {
    for (const part of PARTS)
      expect(neighbors(part.id).length, part.id).toBeGreaterThan(0);
  });

  it("lets only the API reach the database", () => {
    expect(neighbors("documentdb")).toEqual(["api"]);
  });

  it("keeps the workers away from the load balancer", () => {
    expect(neighbors("alb").sort()).toEqual([
      "api",
      "cloudfront",
      "dashboard",
      "portal",
    ]);
  });

  it("has the API call doc-gen directly, and doc-gen touch nothing else but its secret", () => {
    expect(neighbors("docgen").sort()).toEqual(["api", "secrets"]);
    expect(neighbors("docqueue")).toEqual(["api"]);
  });

  it("looks parts up by id", () => {
    expect(partById("efiling").name).toBe("E-filing service");
  });
});

describe("outcome: what one failure does to a submission", () => {
  it("holds the filing in a queue while the court is down, and loses it with direct calls", () => {
    expect(outcome("court-down", "queued")).toMatchObject({
      citizen: "confirmed",
      filing: "delayed",
    });
    expect(outcome("court-down", "direct")).toMatchObject({
      citizen: "error",
      filing: "lost",
    });
  });

  it("retries after a worker crash", () => {
    expect(outcome("efiling-crash", "queued").filing).toBe("delayed");
    expect(outcome("efiling-crash", "direct").filing).toBe("lost");
  });

  it("sets a filing the court keeps rejecting aside for a person", () => {
    expect(outcome("court-rejects", "queued").filing).toBe("needs-attention");
    expect(outcome("court-rejects", "direct").filing).toBe("lost");
  });

  it("keeps an email outage from touching the filing", () => {
    expect(outcome("email-down", "queued")).toMatchObject({
      citizen: "confirmed",
      filing: "delivered",
      email: "delayed",
    });
  });

  it("shows an error for a filing that went through when everything is one request", () => {
    expect(outcome("email-down", "direct")).toMatchObject({
      citizen: "error",
      filing: "delivered",
      email: "lost",
    });
  });

  it("waits for doc-gen to come back", () => {
    expect(outcome("docgen-down", "queued")).toMatchObject({
      citizen: "confirmed",
      filing: "delayed",
    });
    expect(outcome("docgen-down", "direct").filing).toBe("lost");
  });

  it("recovers a submission saved just before the API crashed", () => {
    expect(outcome("api-crash", "queued")).toMatchObject({
      citizen: "error",
      filing: "delayed",
    });
    expect(outcome("api-crash", "direct")).toMatchObject({
      citizen: "error",
      filing: "lost",
    });
  });

  it("never loses a filing in the queued design", () => {
    for (const failure of [
      "court-down",
      "efiling-crash",
      "court-rejects",
      "email-down",
      "docgen-down",
      "api-crash",
    ] as const) {
      expect(outcome(failure, "queued").filing).not.toBe("lost");
    }
  });
});

describe("safeguards", () => {
  it("covers every hazard when all are on", () => {
    expect(uncovered(ALL_SAFEGUARDS)).toEqual([]);
  });

  it("leaves every hazard open with none", () => {
    expect(uncovered([]).length).toBeGreaterThanOrEqual(5);
  });

  it("opens the crash-between-save-and-send gap without the outbox, unless the sweeper catches it", () => {
    expect(uncovered(ALL_SAFEGUARDS.filter((s) => s !== "outbox"))).toEqual([]);
    expect(
      uncovered(
        ALL_SAFEGUARDS.filter((s) => s !== "outbox" && s !== "sweeper"),
      ),
    ).toContain("save-send-gap");
  });

  it("files twice without an idempotency key", () => {
    expect(
      uncovered(ALL_SAFEGUARDS.filter((s) => s !== "idempotency")),
    ).toEqual(["double-filing"]);
  });

  it("lets stuck filings go unnoticed without alarms", () => {
    expect(uncovered(ALL_SAFEGUARDS.filter((s) => s !== "alarms"))).toEqual([
      "unnoticed",
      "outlasts-retention",
    ]);
  });
});

describe("network", () => {
  it("lets the internet reach CloudFront and nothing inside the VPC", () => {
    expect(canConnect("internet", "cloudfront").allowed).toBe(true);
    for (const target of [
      "alb",
      "api",
      "portal",
      "documentdb",
      "docgen",
    ] as const) {
      expect(canConnect("internet", target).allowed, target).toBe(false);
    }
  });

  it("follows the chain from CloudFront to the database", () => {
    expect(canConnect("cloudfront", "alb").allowed).toBe(true);
    expect(canConnect("alb", "api").allowed).toBe(true);
    expect(canConnect("api", "documentdb")).toMatchObject({
      allowed: true,
      port: 27017,
    });
  });

  it("refuses shortcuts to the database", () => {
    for (const source of [
      "portal",
      "dashboard",
      "docgen",
      "efiling",
      "email",
      "alb",
    ] as const) {
      expect(canConnect(source, "documentdb").allowed, source).toBe(false);
    }
  });

  it("accepts no inbound connections on the queue workers", () => {
    for (const worker of ["efiling", "email"] as const) {
      for (const source of ["alb", "api", "portal"] as const) {
        expect(canConnect(source, worker).allowed, `${source}->${worker}`).toBe(
          false,
        );
      }
    }
  });

  it("lets the API, and nothing else, call doc-gen", () => {
    expect(canConnect("api", "docgen").allowed).toBe(true);
    for (const source of [
      "alb",
      "portal",
      "dashboard",
      "efiling",
      "email",
    ] as const) {
      expect(canConnect(source, "docgen").allowed, source).toBe(false);
    }
  });

  it("lets only the right worker reach each outside service", () => {
    expect(canConnect("efiling", "court").allowed).toBe(true);
    expect(canConnect("email", "mail").allowed).toBe(true);
    expect(canConnect("portal", "court").allowed).toBe(false);
    expect(canConnect("api", "court").allowed).toBe(false);
  });
});

describe("access (IAM)", () => {
  it("gives each secret to exactly one service", () => {
    expect(can("efiling", "secret:court")).toBe(true);
    expect(can("api", "secret:court")).toBe(false);
    expect(can("email", "secret:mail")).toBe(true);
    expect(can("efiling", "secret:mail")).toBe(false);
    expect(can("api", "secret:database")).toBe(true);
    expect(can("docgen", "secret:database")).toBe(false);
  });

  it("gives the public-facing sites no AWS permissions at all", () => {
    expect(blastRadius("portal", false).resources).toEqual([]);
    expect(blastRadius("dashboard", false).resources).toEqual([]);
  });

  it("gives doc-gen nothing but its own admin secret", () => {
    expect(blastRadius("docgen", false).resources).toEqual([
      "secret:pocketbase",
    ]);
    expect(can("api", "topic:publish")).toBe(true);
    expect(can("api", "bucket:write")).toBe(true);
  });

  it("limits what a compromised worker exposes", () => {
    expect(blastRadius("email", false).exposes).toEqual([
      "documents",
      "send-mail",
    ]);
    expect(blastRadius("docgen", false).exposes).toEqual([]);
    expect(blastRadius("api", false).exposes).toEqual([
      "case-database",
      "documents",
    ]);
  });

  it("exposes everything from anywhere when all services share one role", () => {
    expect(blastRadius("portal", true).exposes).toEqual([
      "case-database",
      "documents",
      "court-filing",
      "send-mail",
    ]);
  });
});

describe("afterAzLoss", () => {
  const good = { zones: 3, dbReplicas: 2, nat: "per-zone" } as const;

  it("keeps everything but doc-gen running in the full design", () => {
    expect(afterAzLoss(good)).toEqual({
      sites: "up",
      database: "failover",
      filings: "flowing",
      documents: "waiting",
    });
  });

  it("goes dark in a single zone", () => {
    expect(afterAzLoss({ zones: 1, dbReplicas: 0, nat: "single" })).toEqual({
      sites: "down",
      database: "down",
      filings: "paused",
      documents: "waiting",
    });
  });

  it("loses the database without a replica in another zone", () => {
    expect(afterAzLoss({ ...good, dbReplicas: 0 }).database).toBe("down");
  });

  it("pauses outbound filings when the only NAT gateway was in the lost zone", () => {
    expect(afterAzLoss({ ...good, nat: "single" }).filings).toBe("paused");
  });
});
