"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";

export interface Finding {
  issue: string;
  fix: string;
  why: string;
}

/** A list of problems to fix one by one, with a score and the reason for each. */
export function Checkup({ findings }: { findings: readonly Finding[] }) {
  const [fixed, setFixed] = useState<readonly number[]>([]);
  const total = findings.length;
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
        {findings.map((f, i) => {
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
