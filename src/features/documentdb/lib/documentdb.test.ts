import { describe, expect, it } from "vitest";
import { afterFailure, routeOperation } from "./cluster";
import { FEATURES, featureById, statusOn } from "./compat";
import { type ConnectSetup, connectToCluster } from "./connect";
import {
  canRestore,
  cheaperStorage,
  migrationApproach,
  relativeBill,
} from "./planning";

describe("compatibility", () => {
  it("keeps ordinary CRUD and transactions working on both engines", () => {
    expect(statusOn(featureById("crud"), "5.0")).toBe("works");
    expect(statusOn(featureById("transactions"), "8.0")).toBe("works");
  });

  it("needs retryWrites=false before 8.0.2, and nothing after", () => {
    expect(statusOn(featureById("retryable-writes"), "5.0")).toBe("change");
    expect(statusOn(featureById("retryable-writes"), "8.0")).toBe("works");
  });

  it("supports correlated $lookup only on 8.0", () => {
    expect(statusOn(featureById("lookup-correlated"), "5.0")).toBe("no");
    expect(statusOn(featureById("lookup-correlated"), "8.0")).toBe("works");
  });

  it("never has the admin database", () => {
    expect(statusOn(featureById("admin-db"), "8.0")).toBe("no");
  });

  it("explains every feature", () => {
    for (const f of FEATURES) expect(f.how.length).toBeGreaterThan(20);
  });
});

describe("afterFailure", () => {
  it("fails over to a replica when the primary dies", () => {
    const r = afterFailure(2, "primary");
    expect(r.writes).toBe("brief");
    expect(r.dataSafe).toBe(true);
  });

  it("has to build a new instance when there is no replica", () => {
    expect(afterFailure(0, "primary").writes).toBe("minutes");
  });

  it("stays down while the only instance's zone is down", () => {
    expect(afterFailure(0, "primary-zone").writes).toBe("down");
    expect(afterFailure(1, "primary-zone").writes).toBe("brief");
  });

  it("does not interrupt writes when a replica's zone fails", () => {
    expect(afterFailure(2, "replica-zone").writes).toBe("unaffected");
  });

  it("never loses data, because the volume spans three zones", () => {
    for (const event of ["primary", "primary-zone", "replica-zone"] as const) {
      expect(afterFailure(0, event).dataSafe).toBe(true);
    }
  });
});

describe("routeOperation", () => {
  it("always sends writes to the primary", () => {
    expect(routeOperation("write", "secondaryPreferred", 2)).toBe("primary");
  });

  it("sends reads to replicas when asked and available", () => {
    expect(routeOperation("read", "secondaryPreferred", 2)).toBe("replicas");
    expect(routeOperation("read", "primary", 2)).toBe("primary");
  });

  it("falls back to the primary with secondaryPreferred, fails with secondary", () => {
    expect(routeOperation("read", "secondaryPreferred", 0)).toBe("primary");
    expect(routeOperation("read", "secondary", 0)).toBe("nowhere");
  });
});

describe("connectToCluster", () => {
  const base: ConnectSetup = {
    insideVpc: true,
    portOpen: true,
    tls: true,
    engine: "5.0",
    retryWritesOff: true,
    passwordRight: true,
  };
  const failed = (s: ConnectSetup) =>
    connectToCluster(s).checks.find((c) => !c.ok)?.id;

  it("connects when everything is right", () => {
    expect(connectToCluster(base).ok).toBe(true);
  });

  it("fails in order: network, port, TLS, retryable writes, password", () => {
    expect(failed({ ...base, insideVpc: false })).toBe("vpc");
    expect(failed({ ...base, portOpen: false })).toBe("port");
    expect(failed({ ...base, tls: false })).toBe("tls");
    expect(failed({ ...base, retryWritesOff: false })).toBe("retry");
    expect(failed({ ...base, passwordRight: false })).toBe("auth");
  });

  it("accepts the driver default for retryable writes on engine 8.0", () => {
    expect(
      connectToCluster({ ...base, engine: "8.0", retryWritesOff: false }).ok,
    ).toBe(true);
  });

  it("reports the error a driver would show", () => {
    expect(
      connectToCluster({ ...base, retryWritesOff: false }).error,
    ).toContain("Retryable writes are not supported");
  });
});

describe("planning", () => {
  it("prefers standard storage up to a quarter of the bill in I/O", () => {
    expect(cheaperStorage(10)).toBe("standard");
    expect(cheaperStorage(25)).toBe("standard");
    expect(cheaperStorage(40)).toBe("io-optimized");
  });

  it("prices both configurations the same at the break-even", () => {
    expect(relativeBill(25)).toEqual({ standard: 100, ioOptimized: 100 });
    expect(relativeBill(40).ioOptimized).toBeLessThan(100);
    expect(relativeBill(10).ioOptimized).toBeGreaterThan(100);
  });

  it("can restore only inside the retention window", () => {
    expect(canRestore(7, 3)).toBe(true);
    expect(canRestore(7, 7)).toBe(true);
    expect(canRestore(7, 8)).toBe(false);
  });

  it("picks a migration approach from downtime and size", () => {
    expect(migrationApproach({ sizeGb: 50, downtimeOk: true })).toBe("offline");
    expect(migrationApproach({ sizeGb: 500, downtimeOk: false })).toBe(
      "online",
    );
    expect(migrationApproach({ sizeGb: 2000, downtimeOk: false })).toBe(
      "hybrid",
    );
    expect(migrationApproach({ sizeGb: 2000, downtimeOk: true })).toBe(
      "offline",
    );
  });
});
