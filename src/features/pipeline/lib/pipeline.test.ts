import { describe, expect, it } from "vitest";
import { breakerThreshold, deployOutcome } from "./deploy";
import {
  DOCKERFILES,
  deployVersion,
  emptyRelease,
  pushTag,
  rebuiltSteps,
  rollback,
  runningVersion,
} from "./image";
import { scopeOf, subClaim, trustAllows } from "./oidc";
import { audit, LEAST_PRIVILEGE } from "./permissions";
import { runPipeline } from "./run";

const repo = { owner: "acme", ownerId: 1001, repo: "api", repoId: 2002 };

describe("subClaim", () => {
  it("names the branch for a push", () => {
    expect(
      subClaim({ ...repo, immutable: false, event: "push", ref: "main" }),
    ).toBe("repo:acme/api:ref:refs/heads/main");
  });

  it("adds the numeric IDs for repositories on the immutable format", () => {
    expect(
      subClaim({ ...repo, immutable: true, event: "push", ref: "main" }),
    ).toBe("repo:acme@1001/api@2002:ref:refs/heads/main");
  });

  it("says pull_request instead of a branch for pull requests", () => {
    expect(
      subClaim({
        ...repo,
        immutable: true,
        event: "pull_request",
        ref: "feature/login",
      }),
    ).toBe("repo:acme@1001/api@2002:pull_request");
  });

  it("names the tag for a tag push", () => {
    expect(
      subClaim({ ...repo, immutable: true, event: "tag", ref: "v1.2.0" }),
    ).toBe("repo:acme@1001/api@2002:ref:refs/tags/v1.2.0");
  });

  it("names the environment, and nothing else, when the job uses one", () => {
    expect(
      subClaim({
        ...repo,
        immutable: true,
        event: "push",
        ref: "main",
        environment: "production",
      }),
    ).toBe("repo:acme@1001/api@2002:environment:production");
  });
});

describe("trustAllows", () => {
  const token = {
    aud: "sts.amazonaws.com",
    sub: "repo:acme@1001/api@2002:ref:refs/heads/main",
  };

  it("allows an exact match", () => {
    expect(
      trustAllows(
        { audience: "sts.amazonaws.com", subPatterns: [token.sub] },
        token,
      ),
    ).toEqual({
      allowed: true,
      reason: "ok",
    });
  });

  it("refuses a name-only pattern for a token with IDs", () => {
    expect(
      trustAllows(
        {
          audience: "sts.amazonaws.com",
          subPatterns: ["repo:acme/api:ref:refs/heads/main"],
        },
        token,
      ),
    ).toEqual({ allowed: false, reason: "subject" });
  });

  it("refuses the wrong audience before looking at the subject", () => {
    expect(
      trustAllows(
        { audience: "sts.amazonaws.com", subPatterns: ["*"] },
        { ...token, aud: "other" },
      ),
    ).toEqual({
      allowed: false,
      reason: "audience",
    });
  });

  it("supports wildcards, and any one of several patterns is enough", () => {
    const trust = {
      audience: "sts.amazonaws.com",
      subPatterns: ["repo:acme/api:*", "repo:acme@1001/api@2002:*"],
    };
    expect(trustAllows(trust, token).allowed).toBe(true);
    expect(
      trustAllows(trust, {
        ...token,
        sub: "repo:evil@9/api@8:ref:refs/heads/main",
      }).allowed,
    ).toBe(false);
  });
});

describe("scopeOf", () => {
  it("grades how much a pattern lets in", () => {
    expect(scopeOf("repo:acme@1001/api@2002:ref:refs/heads/main")).toBe(
      "one-ref",
    );
    expect(scopeOf("repo:acme@1001/api@2002:environment:production")).toBe(
      "one-ref",
    );
    expect(scopeOf("repo:acme@1001/api@2002:*")).toBe("whole-repo");
    expect(scopeOf("repo:acme@1001/*")).toBe("whole-org");
  });
});

describe("image tags", () => {
  const v1 = { version: 1, sha: "a1b2c3d" };
  const v2 = { version: 2, sha: "e4f5a6b" };

  it("runs the version that was just deployed", () => {
    const state = deployVersion(
      deployVersion(emptyRelease(), "sha", v1),
      "sha",
      v2,
    );
    expect(state.revisions.map((r) => r.image)).toEqual([
      "acme-api:a1b2c3d",
      "acme-api:e4f5a6b",
    ]);
    expect(runningVersion(state)).toBe(2);
  });

  it("rolls back to the old code when each image has its own tag", () => {
    const state = rollback(
      deployVersion(deployVersion(emptyRelease(), "sha", v1), "sha", v2),
    );
    expect(state.active).toBe(1);
    expect(runningVersion(state)).toBe(1);
  });

  it("rolls back to the same new code when every revision says latest", () => {
    const state = rollback(
      deployVersion(deployVersion(emptyRelease(), "latest", v1), "latest", v2),
    );
    expect(state.active).toBe(1);
    expect(runningVersion(state)).toBe(2);
  });

  it("does not roll back past the first revision", () => {
    const state = rollback(deployVersion(emptyRelease(), "sha", v1));
    expect(state.active).toBe(1);
  });

  it("refuses to overwrite a tag in an immutable repository", () => {
    const first = pushTag({}, "latest", 1, true);
    expect(first.ok).toBe(true);
    expect(pushTag(first.tags, "latest", 2, true)).toEqual({
      ok: false,
      tags: { latest: 1 },
    });
    expect(pushTag(first.tags, "latest", 2, false)).toEqual({
      ok: true,
      tags: { latest: 2 },
    });
  });
});

describe("rebuiltSteps", () => {
  it("rebuilds everything after a source change when all files are copied first", () => {
    expect(rebuiltSteps(DOCKERFILES.naive, "source")).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });

  it("keeps the dependency install cached when the manifests are copied separately", () => {
    expect(rebuiltSteps(DOCKERFILES.ordered, "source")).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it("reinstalls when the manifest itself changes", () => {
    expect(rebuiltSteps(DOCKERFILES.ordered, "manifest")).toEqual([
      false,
      true,
      true,
      true,
      true,
    ]);
  });

  it("rebuilds nothing when nothing changed", () => {
    expect(rebuiltSteps(DOCKERFILES.ordered, "nothing")).toEqual([
      false,
      false,
      false,
      false,
      false,
    ]);
  });
});

describe("deployOutcome", () => {
  const base = {
    healthy: false,
    circuitBreaker: true,
    rollback: true,
    hasPrevious: true,
  };

  it("completes when the new tasks are healthy", () => {
    expect(deployOutcome({ ...base, healthy: true })).toEqual({
      result: "completed",
      serving: "new",
    });
  });

  it("rolls back a broken version when the breaker and rollback are on", () => {
    expect(deployOutcome(base)).toEqual({
      result: "rolled-back",
      serving: "old",
    });
  });

  it("stops but does not roll back when rollback is off", () => {
    expect(deployOutcome({ ...base, rollback: false })).toEqual({
      result: "failed",
      serving: "old",
    });
  });

  it("keeps trying forever without the breaker", () => {
    expect(deployOutcome({ ...base, circuitBreaker: false })).toEqual({
      result: "stuck",
      serving: "old",
    });
  });

  it("has nothing to roll back to on a first deployment", () => {
    expect(deployOutcome({ ...base, hasPrevious: false })).toEqual({
      result: "failed",
      serving: "nothing",
    });
  });
});

describe("breakerThreshold", () => {
  it("is half the desired count, never below 3 or above 200", () => {
    expect(breakerThreshold(1)).toBe(3);
    expect(breakerThreshold(25)).toBe(13);
    expect(breakerThreshold(400)).toBe(200);
    expect(breakerThreshold(800)).toBe(200);
  });
});

describe("audit", () => {
  it("passes every step with the least-privilege set and finds nothing extra", () => {
    const result = audit(LEAST_PRIVILEGE);
    expect(result.blockedAt).toBeNull();
    expect(result.excess).toEqual([]);
  });

  it("stops at the first step whose permission is missing", () => {
    const result = audit(LEAST_PRIVILEGE.filter((p) => p !== "iam:PassRole"));
    expect(result.blockedAt).toBe("register");
    expect(result.steps.find((s) => s.id === "register")?.missing).toEqual([
      "iam:PassRole",
    ]);
    expect(result.steps.find((s) => s.id === "push")?.ok).toBe(true);
  });

  it("stops at the login with no permissions at all", () => {
    expect(audit([]).blockedAt).toBe("login");
  });

  it("lets a wildcard through, and reports it as more than the pipeline needs", () => {
    const result = audit(["*"]);
    expect(result.blockedAt).toBeNull();
    expect(result.excess).toEqual(["*"]);
  });

  it("reports unused grants next to the needed ones", () => {
    expect(audit([...LEAST_PRIVILEGE, "iam:*"]).excess).toEqual(["iam:*"]);
  });
});

describe("runPipeline", () => {
  const good = {
    event: "push" as const,
    branch: "main",
    testsPass: true,
    trustMatches: true,
    newVersionHealthy: true,
    circuitBreaker: true,
  };
  const statuses = (
    input:
      | typeof good
      | (Omit<typeof good, "event"> & { event: "pull_request" }),
  ) => runPipeline(input).stages.map((s) => s.status);

  it("deploys a push to main that passes every stage", () => {
    expect(runPipeline(good).outcome).toBe("deployed");
    expect(statuses(good)).toEqual([
      "passed",
      "passed",
      "passed",
      "passed",
      "passed",
      "passed",
    ]);
  });

  it("only tests a pull request or another branch", () => {
    expect(runPipeline({ ...good, event: "pull_request" }).outcome).toBe(
      "tested-only",
    );
    expect(statuses({ ...good, branch: "feature/login" })).toEqual([
      "passed",
      "skipped",
      "skipped",
      "skipped",
      "skipped",
      "skipped",
    ]);
  });

  it("stops at failing tests", () => {
    const run = runPipeline({ ...good, testsPass: false });
    expect(run.outcome).toBe("stopped");
    expect(run.stages[0].status).toBe("failed");
    expect(run.stages[1].status).toBe("skipped");
  });

  it("is denied at the login when the trust policy does not match", () => {
    const run = runPipeline({ ...good, trustMatches: false });
    expect(run.outcome).toBe("denied");
    expect(run.stages.map((s) => s.status)).toEqual([
      "passed",
      "failed",
      "skipped",
      "skipped",
      "skipped",
      "skipped",
    ]);
  });

  it("rolls back a broken version with the breaker, and hangs without it", () => {
    expect(runPipeline({ ...good, newVersionHealthy: false }).outcome).toBe(
      "rolled-back",
    );
    expect(
      runPipeline({ ...good, newVersionHealthy: false, circuitBreaker: false })
        .outcome,
    ).toBe("stuck");
  });
});
