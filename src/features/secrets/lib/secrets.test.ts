import { describe, expect, it } from "vitest";
import {
  type AccessSetup,
  canReadSecret,
  exposure,
  INITIAL_DELIVERY,
  PLACE_IDS,
  readableParams,
  redeploy,
  refresh,
  rotate,
  works,
} from "./secrets";

describe("exposure", () => {
  it("treats code, images, plain variables and chat as exposed", () => {
    for (const id of ["code", "image", "env", "chat"] as const) {
      expect(exposure(id).safe).toBe(false);
    }
  });

  it("treats the two secret stores as safe", () => {
    expect(exposure("parameter").safe).toBe(true);
    expect(exposure("secret").safe).toBe(true);
  });

  it("says who can see each one", () => {
    for (const id of PLACE_IDS)
      expect(exposure(id).seenBy.length).toBeGreaterThan(10);
  });
});

describe("canReadSecret", () => {
  const base: AccessSetup = {
    identityAllows: true,
    customerKey: false,
    keyAllows: false,
    resourceDeny: false,
  };
  const failed = (s: AccessSetup) =>
    canReadSecret(s).checks.find((c) => !c.ok)?.id;

  it("allows a role with GetSecretValue on a secret under the AWS managed key", () => {
    expect(canReadSecret(base).allowed).toBe(true);
  });

  it("needs the IAM permission", () => {
    expect(failed({ ...base, identityAllows: false })).toBe("identity");
  });

  it("also needs kms:Decrypt when a customer managed key is used", () => {
    expect(failed({ ...base, customerKey: true })).toBe("key");
    expect(
      canReadSecret({ ...base, customerKey: true, keyAllows: true }).allowed,
    ).toBe(true);
  });

  it("lets a deny in the secret's resource policy beat everything", () => {
    const r = canReadSecret({ ...base, resourceDeny: true });
    expect(r.allowed).toBe(false);
    expect(r.checks).toHaveLength(1);
  });
});

describe("delivery after a rotation", () => {
  it("starts with both tasks holding the current value", () => {
    expect(works(INITIAL_DELIVERY, "injected")).toBe(true);
    expect(works(INITIAL_DELIVERY, "fetched")).toBe(true);
  });

  it("leaves both tasks stale right after a rotation", () => {
    const s = rotate(INITIAL_DELIVERY);
    expect(s.current).toBe(2);
    expect(works(s, "injected")).toBe(false);
    expect(works(s, "fetched")).toBe(false);
  });

  it("fixes the fetching task with a refresh and the injected one only with a redeploy", () => {
    const refreshed = refresh(rotate(INITIAL_DELIVERY));
    expect(works(refreshed, "fetched")).toBe(true);
    expect(works(refreshed, "injected")).toBe(false);
    expect(works(redeploy(refreshed), "injected")).toBe(true);
  });
});

describe("readableParams", () => {
  const names = [
    "/acme/prod/api/DB_HOST",
    "/acme/prod/api/DB_PASSWORD",
    "/acme/dev/api/DB_HOST",
    "/shared/LOG_LEVEL",
  ];

  it("grants everything under a path", () => {
    expect(readableParams("/acme/prod/*", names)).toEqual(names.slice(0, 2));
  });

  it("can be as narrow as one parameter", () => {
    expect(readableParams("/acme/dev/api/DB_HOST", names)).toEqual([
      "/acme/dev/api/DB_HOST",
    ]);
  });

  it("does not leak across environments", () => {
    expect(readableParams("/acme/dev/*", names)).not.toContain(
      "/acme/prod/api/DB_PASSWORD",
    );
  });
});
