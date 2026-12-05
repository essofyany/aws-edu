import { describe, expect, it } from "vitest";
import { type BucketConfig, DEFAULT_BUCKET, evaluateAccess } from "./access";

const cfg = (patch: Partial<BucketConfig> = {}): BucketConfig => ({
  ...DEFAULT_BUCKET,
  ...patch,
});
const failed = (r: ReturnType<typeof evaluateAccess>) =>
  r.checks.find((c) => !c.ok)?.id;

describe("evaluateAccess", () => {
  it("is private by default", () => {
    expect(evaluateAccess(cfg(), "stranger").allowed).toBe(false);
    expect(failed(evaluateAccess(cfg(), "stranger"))).toBe("public-policy");
  });

  it("Block Public Access overrides a public bucket policy", () => {
    const r = evaluateAccess(cfg({ publicReadPolicy: true }), "stranger");
    expect(r.allowed).toBe(false);
    expect(failed(r)).toBe("block-public-access");
  });

  it("goes public only with the policy on and the block off", () => {
    const open = cfg({ publicReadPolicy: true, blockPublicAccess: false });
    expect(evaluateAccess(open, "stranger").allowed).toBe(true);
    expect(evaluateAccess(open, "youssef").allowed).toBe(true);
    expect(
      evaluateAccess(cfg({ blockPublicAccess: false }), "stranger").allowed,
    ).toBe(false);
  });

  it("lets an IAM user with permission in, whatever the public settings", () => {
    expect(evaluateAccess(cfg(), "amina").allowed).toBe(true);
    expect(evaluateAccess(cfg(), "youssef").allowed).toBe(false);
  });

  it("honours a presigned link until it expires, even with the block on", () => {
    expect(evaluateAccess(cfg(), "presigned").allowed).toBe(true);
    const r = evaluateAccess(cfg({ presignExpired: true }), "presigned");
    expect(r.allowed).toBe(false);
    expect(failed(r)).toBe("expiry");
  });
});
