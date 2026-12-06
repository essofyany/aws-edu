"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { readableParams } from "../lib/secrets";

const PARAMS: readonly { name: string; type: "String" | "SecureString" }[] = [
  { name: "/acme/prod/api/DB_HOST", type: "String" },
  { name: "/acme/prod/api/DB_PASSWORD", type: "SecureString" },
  { name: "/acme/prod/api/FEATURE_EXPORT", type: "String" },
  { name: "/acme/dev/api/DB_HOST", type: "String" },
  { name: "/acme/dev/api/DB_PASSWORD", type: "SecureString" },
  { name: "/acme/shared/LOG_LEVEL", type: "String" },
];

const POLICIES = [
  { path: "/acme/prod/api/*", who: "The production API's role" },
  { path: "/acme/dev/*", who: "A developer's role" },
  { path: "/acme/prod/api/DB_HOST", who: "A role that needs one value" },
  { path: "/acme/*", who: "A role written in a hurry" },
] as const;

export function ParamPaths() {
  const [policy, setPolicy] = useState(0);
  const { path, who } = POLICIES[policy];
  const readable = readableParams(
    path,
    PARAMS.map((p) => p.name),
  );
  const prodSecret = readable.includes("/acme/prod/api/DB_PASSWORD");

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15px]">
        <label htmlFor="param-policy">The policy allows reading</label>
        <select
          id="param-policy"
          className="max-w-full rounded border border-line bg-bg px-2 py-1 font-mono"
          value={policy}
          onChange={(e) => setPolicy(Number(e.target.value))}
        >
          {POLICIES.map((p, i) => (
            <option key={p.path} value={i}>
              {p.path}
            </option>
          ))}
        </select>
        <span className="text-mute">({who})</span>
      </div>
      <pre className="text-[13px]">{`"Action": ["ssm:GetParameter", "ssm:GetParametersByPath"],
"Resource": "arn:aws:ssm:eu-west-1:123456789012:parameter${path}"`}</pre>
      <ul className="grid gap-1.5" data-testid="param-list">
        {PARAMS.map((p) => {
          const ok = readable.includes(p.name);
          return (
            <li
              key={p.name}
              data-readable={ok}
              className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-[14.5px] ${
                ok
                  ? "border-allow bg-allow-soft"
                  : "border-line bg-bg opacity-60"
              }`}
            >
              <span
                className={`font-mono font-semibold ${ok ? "text-allow" : "text-deny"}`}
              >
                {ok ? "✓" : "✕"}
              </span>
              <code className="border-0 bg-transparent p-0">{p.name}</code>
              <Chip tone={p.type === "SecureString" ? "deny" : "neutral"}>
                {p.type}
              </Chip>
            </li>
          );
        })}
      </ul>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="param-count">
          {readable.length} of {PARAMS.length} parameters readable.
        </b>{" "}
        <span className="text-mute">
          {prodSecret && policy !== 0
            ? "That includes the production database password, which this role has no business reading."
            : "Each level of the path is a place where a permission can stop."}
        </span>
      </p>
    </>
  );
}
