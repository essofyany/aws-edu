"use client";

import { useState } from "react";
import { Note, Stamp } from "@/components/ui";
import { canRestore } from "../lib/planning";

const RESTORE_LABELS = ["Recoverable", "Gone"] as const;
const MAX_DAYS = 40;

export function RestoreSim() {
  const [retention, setRetention] = useState(7);
  const [daysAgo, setDaysAgo] = useState(10);
  const ok = canRestore(retention, daysAgo);

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label htmlFor="restore-retention" className="flex items-center gap-2">
          Backup retention
          <select
            id="restore-retention"
            className="rounded border border-line bg-bg px-2 py-1"
            value={retention}
            onChange={(e) => setRetention(Number(e.target.value))}
          >
            {[1, 7, 14, 35].map((d) => (
              <option key={d} value={d}>
                {d} day{d === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="restore-days"
          className="flex flex-wrap items-center gap-3"
        >
          <span>
            Bad data was written <b data-testid="restore-days">{daysAgo}</b>{" "}
            days ago
          </span>
          <input
            id="restore-days"
            type="range"
            min={1}
            max={MAX_DAYS}
            value={daysAgo}
            aria-label="Days since the mistake"
            className="min-w-[120px] flex-1"
            onChange={(e) => setDaysAgo(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="relative h-7 overflow-hidden rounded border border-line bg-code">
        <i
          className="absolute top-0 right-0 bottom-0 bg-allow-soft"
          style={{ width: `${(retention / MAX_DAYS) * 100}%` }}
        />
        <span
          className={`absolute top-0 bottom-0 w-[3px] rounded ${ok ? "bg-allow" : "bg-deny"}`}
          style={{ right: `${(daysAgo / MAX_DAYS) * 100}%` }}
          aria-hidden="true"
        />
      </div>
      <p className="flex justify-between text-sm text-mute">
        <span>{MAX_DAYS} days ago</span>
        <span>the shaded part can be restored to any second</span>
        <span>now</span>
      </p>
      <div className="flex flex-wrap items-center gap-4" aria-live="polite">
        <Stamp
          key={`${retention}-${daysAgo}`}
          allowed={ok}
          labels={RESTORE_LABELS}
          small
          testId="restore-stamp"
        />
        <p className="flex-[1_1_220px] text-[15px] text-mute">
          {ok
            ? "You can restore to the moment just before the mistake. The restore creates a new cluster, with a new endpoint, beside the old one."
            : "The mistake is older than the retention period. Only a manual snapshot taken before it could help."}
        </p>
      </div>
      <Note>
        A restore never overwrites the running cluster. You get a second
        cluster, copy back what you need or point the app at it, then delete the
        one you no longer want.
      </Note>
    </>
  );
}
