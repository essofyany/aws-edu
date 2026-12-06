"use client";

import { useState } from "react";
import { Chip, Stamp } from "@/components/ui";
import {
  scopeOf,
  subClaim,
  type TrustScope,
  trustAllows,
  type WorkflowContext,
} from "../lib/oidc";

const REPO = { owner: "acme", ownerId: 1001, repo: "api", repoId: 2002 };

const EVENTS: Record<
  string,
  { label: string; event: WorkflowContext["event"]; ref: string }
> = {
  main: { label: "a push to main", event: "push", ref: "main" },
  feature: {
    label: "a push to feature/login",
    event: "push",
    ref: "feature/login",
  },
  pr: { label: "a pull request", event: "pull_request", ref: "feature/login" },
  tag: { label: "the tag v1.2.0", event: "tag", ref: "v1.2.0" },
};

const PATTERNS: readonly { label: string; pattern: string }[] = [
  {
    label: "Only the main branch",
    pattern: "repo:acme@1001/api@2002:ref:refs/heads/main",
  },
  {
    label: "Only main, written with names only",
    pattern: "repo:acme/api:ref:refs/heads/main",
  },
  {
    label: "Only the production environment",
    pattern: "repo:acme@1001/api@2002:environment:production",
  },
  {
    label: "Anything in this repository",
    pattern: "repo:acme@1001/api@2002:*",
  },
  { label: "Any repository in the organisation", pattern: "repo:acme@1001/*" },
];

const SCOPE: Record<
  TrustScope,
  { text: string; tone: "allow" | "neutral" | "deny" }
> = {
  "one-ref": { text: "narrow: one branch or environment", tone: "allow" },
  "whole-repo": { text: "wide: every branch and pull request", tone: "deny" },
  "whole-org": { text: "very wide: every repository", tone: "deny" },
};

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";

export function TrustChecker() {
  const [immutable, setImmutable] = useState(true);
  const [eventId, setEventId] = useState("main");
  const [environment, setEnvironment] = useState("");
  const [patternIndex, setPatternIndex] = useState(0);

  const sub = subClaim({
    ...REPO,
    immutable,
    event: EVENTS[eventId].event,
    ref: EVENTS[eventId].ref,
    environment: environment || undefined,
  });
  const { pattern } = PATTERNS[patternIndex];
  const decision = trustAllows(
    { audience: "sts.amazonaws.com", subPatterns: [pattern] },
    { aud: "sts.amazonaws.com", sub },
  );
  const scope = scopeOf(pattern);

  let why: string;
  if (!decision.allowed) {
    why =
      !immutable && pattern.includes("@")
        ? "The policy expects the IDs, and this older repository's token has names only."
        : immutable && !pattern.includes("@")
          ? "The policy is written with names only, and this repository's token carries IDs. This is the most common reason a new repository cannot log in."
          : "The token's subject is not what the policy asks for, so AWS refuses. The job gets no credentials at all.";
  } else if (scope === "one-ref") {
    why =
      "The subject matches exactly. Only this one source can assume the role.";
  } else {
    why =
      "It matches, but so would a great deal else. Anyone who can push a branch or open a pull request here can run a workflow that assumes this role.";
  }

  return (
    <>
      <div className="grid gap-[18px] md:grid-cols-2">
        <div className="grid content-start gap-2.5 text-[15px]">
          <b className="font-display text-base">The job</b>
          <label
            htmlFor="trust-format"
            className="flex flex-wrap items-center gap-2"
          >
            Repository created
            <select
              id="trust-format"
              className={SELECT}
              value={immutable ? "new" : "old"}
              onChange={(e) => setImmutable(e.target.value === "new")}
            >
              <option value="new">after 15 July 2026</option>
              <option value="old">before 15 July 2026</option>
            </select>
          </label>
          <label
            htmlFor="trust-event"
            className="flex flex-wrap items-center gap-2"
          >
            Triggered by
            <select
              id="trust-event"
              className={SELECT}
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
            >
              {Object.entries(EVENTS).map(([key, e]) => (
                <option key={key} value={key}>
                  {e.label}
                </option>
              ))}
            </select>
          </label>
          <label
            htmlFor="trust-env"
            className="flex flex-wrap items-center gap-2"
          >
            Job environment
            <select
              id="trust-env"
              className={SELECT}
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
            >
              <option value="">none</option>
              <option value="production">production</option>
            </select>
          </label>
          <div>
            <span className="text-[13.5px] text-mute">
              Subject in its token:
            </span>
            <code
              data-testid="trust-sub"
              className="mt-1 block [overflow-wrap:anywhere]"
            >
              {sub}
            </code>
          </div>
        </div>
        <div className="grid content-start gap-2.5 text-[15px]">
          <b className="font-display text-base">The role&apos;s trust policy</b>
          <label
            htmlFor="trust-pattern"
            className="flex flex-wrap items-center gap-2"
          >
            Allows
            <select
              id="trust-pattern"
              className={SELECT}
              value={patternIndex}
              onChange={(e) => setPatternIndex(Number(e.target.value))}
            >
              {PATTERNS.map((p, i) => (
                <option key={p.pattern} value={i}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <div>
            <span className="text-[13.5px] text-mute">
              Its condition on the subject:
            </span>
            <code className="mt-1 block [overflow-wrap:anywhere]">
              {pattern}
            </code>
          </div>
          <span className="justify-self-start">
            <Chip tone={SCOPE[scope].tone}>
              <span data-testid="trust-scope">{SCOPE[scope].text}</span>
            </Chip>
          </span>
        </div>
      </div>
      <div
        className="flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5"
        aria-live="polite"
      >
        <Stamp
          key={`${sub}${pattern}`}
          small
          allowed={decision.allowed}
          labels={["Assumed", "Denied"]}
          testId="trust-stamp"
        />
        <p className="min-w-[200px] flex-1 text-[15.5px] text-mute">{why}</p>
      </div>
    </>
  );
}
