"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";

const FINDINGS = [
  {
    issue: "The root user has no MFA",
    fix: "Turn on MFA",
    why: "Root can do anything, including closing the account. A stolen password alone should never be enough.",
  },
  {
    issue: "The root user has an access key",
    fix: "Delete the key",
    why: "A root access key is a permanent, all-powerful secret. Almost nothing needs it. Use an admin role for daily work.",
  },
  {
    issue: 'Four people share the user "dev-team"',
    fix: "Give each person an identity",
    why: "With a shared login you cannot tell who did what, and you cannot remove one person without locking out the rest.",
  },
  {
    issue: "Youssef, an auditor, has AdministratorAccess",
    fix: "Replace with read-only",
    why: "Least privilege: grant only what the job needs. If his credentials leak, the damage is limited to reading.",
  },
  {
    issue: "An access key has not been rotated in 412 days",
    fix: "Rotate, or switch to a role",
    why: "The longer a key lives, the more places it has been copied to. Short-lived credentials from roles remove the problem.",
  },
  {
    issue: "Policies are attached to 14 individual users",
    fix: "Move them to groups",
    why: "Per-user policies drift apart. Groups keep people with the same job on the same permissions, and make offboarding one step.",
  },
] as const;

export function SecurityCheckup() {
  const [fixed, setFixed] = useState<readonly number[]>([]);
  const total = FINDINGS.length;
  const done = fixed.length;
  const bar =
    done === total ? "bg-allow" : done >= total / 2 ? "bg-accent" : "bg-deny";

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <b
          data-testid="checkup-score"
          className="font-display text-3xl font-extrabold tabular-nums"
        >
          {done} / {total}
        </b>
        <span className="text-mute">issues fixed</span>
      </div>
      <div className="h-3.5 overflow-hidden rounded-full border border-line bg-code">
        <i
          className={`block h-full motion-safe:transition-all duration-300 ${bar}`}
          style={{ width: `${Math.max(4, (done / total) * 100)}%` }}
        />
      </div>
      <div className="grid gap-2">
        {FINDINGS.map((f, i) => {
          const isFixed = fixed.includes(i);
          return (
            <div
              key={f.issue}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-1.5 rounded-lg border border-l-[5px] border-line bg-bg px-[13px] py-[11px] ${
                isFixed ? "border-l-allow" : "border-l-deny"
              }`}
            >
              <b className="text-[15.5px]">
                {isFixed && "Fixed: "}
                {f.issue}
              </b>
              {isFixed ? (
                <Chip tone="allow">done</Chip>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => setFixed([...fixed, i])}
                >
                  {f.fix}
                </button>
              )}
              {isFixed && (
                <p className="col-span-full text-[14.5px] text-mute">{f.why}</p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
