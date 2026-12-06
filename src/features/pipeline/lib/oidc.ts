import { globMatch } from "@/features/iam/lib/policy-engine";

export interface WorkflowContext {
  owner: string;
  ownerId: number;
  repo: string;
  repoId: number;
  /** Repositories created, renamed or transferred after 15 July 2026 carry IDs. */
  immutable: boolean;
  event: "push" | "pull_request" | "tag";
  /** Branch or tag name. */
  ref: string;
  /** Set when the job declares `environment:`. It replaces the ref. */
  environment?: string;
}

/** The `sub` claim GitHub puts in the token for this job. */
export function subClaim(ctx: WorkflowContext): string {
  const prefix = ctx.immutable
    ? `repo:${ctx.owner}@${ctx.ownerId}/${ctx.repo}@${ctx.repoId}`
    : `repo:${ctx.owner}/${ctx.repo}`;
  if (ctx.environment) return `${prefix}:environment:${ctx.environment}`;
  if (ctx.event === "pull_request") return `${prefix}:pull_request`;
  return `${prefix}:ref:refs/${ctx.event === "tag" ? "tags" : "heads"}/${ctx.ref}`;
}

export interface TrustPolicy {
  audience: string;
  /** Values of the `sub` condition. `*` and `?` are wildcards (StringLike). */
  subPatterns: readonly string[];
}

export interface TrustDecision {
  allowed: boolean;
  reason: "ok" | "audience" | "subject";
}

/** Would STS let a job holding this token assume the role? */
export function trustAllows(
  trust: TrustPolicy,
  token: { aud: string; sub: string },
): TrustDecision {
  if (token.aud !== trust.audience)
    return { allowed: false, reason: "audience" };
  return trust.subPatterns.some((pattern) => globMatch(pattern, token.sub))
    ? { allowed: true, reason: "ok" }
    : { allowed: false, reason: "subject" };
}

export type TrustScope = "one-ref" | "whole-repo" | "whole-org";

/** How much a `sub` pattern lets in. */
export function scopeOf(pattern: string): TrustScope {
  if (!pattern.includes("*")) return "one-ref";
  const repoPart =
    pattern
      .replace(/^repo:/, "")
      .split("/")[1]
      ?.split(":")[0] ?? "*";
  return repoPart.includes("*") ? "whole-org" : "whole-repo";
}
