import { describe, expect, it } from "vitest";
import {
  HEALTHY_PATH,
  healthTimeline,
  matchRule,
  type RequestSetup,
  type Rule,
  traceRequest,
} from "./balancer";

const rules: Rule[] = [
  {
    priority: 10,
    host: "api.acme.example",
    path: "/orders/*",
    action: "forward to tg-orders",
  },
  { priority: 20, host: "api.acme.example", action: "forward to tg-api" },
  { priority: 30, path: "/admin/*", action: "return 403" },
];

describe("matchRule", () => {
  it("takes the first rule, by priority, whose conditions all match", () => {
    expect(
      matchRule(rules, { host: "api.acme.example", path: "/orders/42" })
        ?.priority,
    ).toBe(10);
    expect(
      matchRule(rules, { host: "api.acme.example", path: "/users" })?.priority,
    ).toBe(20);
  });

  it("does not depend on the order the rules are listed in", () => {
    const shuffled = [rules[2], rules[1], rules[0]];
    expect(
      matchRule(shuffled, { host: "api.acme.example", path: "/orders/42" })
        ?.priority,
    ).toBe(10);
  });

  it("matches a path rule on any host", () => {
    expect(
      matchRule(rules, { host: "www.acme.example", path: "/admin/users" })
        ?.priority,
    ).toBe(30);
  });

  it("lets an earlier rule shadow a later one", () => {
    expect(
      matchRule(rules, { host: "api.acme.example", path: "/admin/users" })
        ?.priority,
    ).toBe(20);
  });

  it("returns null when only the default action is left", () => {
    expect(
      matchRule(rules, { host: "www.acme.example", path: "/" }),
    ).toBeNull();
  });

  it("compares hosts without regard to case, paths exactly", () => {
    expect(
      matchRule(rules, { host: "API.acme.example", path: "/x" })?.priority,
    ).toBe(20);
    expect(
      matchRule(rules, { host: "www.acme.example", path: "/Admin/users" }),
    ).toBeNull();
  });
});

describe("healthTimeline", () => {
  const settings = { healthyThreshold: 3, unhealthyThreshold: 2 };
  const run = (pattern: string) =>
    healthTimeline(
      [...pattern].map((c) => c === "1"),
      settings,
    ).join(" ");

  it("calls a new target healthy after its first good check", () => {
    expect(run("1")).toBe("healthy");
  });

  it("needs consecutive failures to mark a target unhealthy", () => {
    expect(run("101")).toBe("healthy healthy healthy");
    expect(run("100")).toBe("healthy healthy unhealthy");
  });

  it("needs consecutive successes to bring it back", () => {
    expect(run("100110111")).toBe(
      "healthy healthy unhealthy unhealthy unhealthy unhealthy unhealthy unhealthy healthy",
    );
  });

  it("keeps a target that never answers out of service", () => {
    expect(run("000")).toBe("initial unhealthy unhealthy");
  });
});

describe("traceRequest", () => {
  const setup = (patch: Partial<RequestSetup> = {}): RequestSetup => ({
    ...HEALTHY_PATH,
    ...patch,
  });
  const failedAt = (r: ReturnType<typeof traceRequest>) =>
    r.checks.find((c) => !c.ok)?.id;

  it("answers 200 when the whole path is in place", () => {
    const r = traceRequest(setup());
    expect(r.ok).toBe(true);
    expect(r.status).toBe("200 OK");
    expect(r.checks).toHaveLength(7);
  });

  it("gives each broken link its own symptom", () => {
    expect(traceRequest(setup({ dnsRecord: false })).status).toBe("No DNS");
    expect(traceRequest(setup({ balancerOpen: false })).status).toBe("Timeout");
    expect(traceRequest(setup({ certValid: false })).status).toBe("TLS error");
    expect(traceRequest(setup({ ruleMatches: false })).status).toBe("404");
    expect(traceRequest(setup({ targetsRegistered: false })).status).toBe(
      "503",
    );
    expect(traceRequest(setup({ targetReachable: false })).status).toBe("504");
    expect(traceRequest(setup({ appResponds: false })).status).toBe("502");
  });

  it("stops at the first broken link", () => {
    const r = traceRequest(setup({ certValid: false, appResponds: false }));
    expect(failedAt(r)).toBe("cert");
    expect(r.checks).toHaveLength(3);
  });
});
