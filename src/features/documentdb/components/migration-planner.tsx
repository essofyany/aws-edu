"use client";

import { useState } from "react";
import { type MigrationApproach, migrationApproach } from "../lib/planning";

const SIZES = [
  { label: "under 100 GB", gb: 50 },
  { label: "a few hundred GB", gb: 400 },
  { label: "more than 1 TB", gb: 2000 },
] as const;

const APPROACHES: Record<
  MigrationApproach,
  { name: string; how: string; cost: string }
> = {
  offline: {
    name: "Offline: dump and restore",
    how: "Stop writes, export everything with mongodump, import it with mongorestore, then start the app against DocumentDB.",
    cost: "The simplest and fastest to run, with nothing to keep in sync. The app is down for the whole copy.",
  },
  online: {
    name: "Online: AWS Database Migration Service",
    how: "DMS copies the existing data while the app keeps running, then follows the source's oplog and applies every change until you switch over.",
    cost: "Downtime shrinks to the moment of the switch. You run and watch a replication task, and the source must be a replica set.",
  },
  hybrid: {
    name: "Hybrid: dump and restore, then DMS",
    how: "Move the bulk with mongodump and mongorestore, which copy in parallel and are much faster for large data, then let DMS replicate what changed since the dump.",
    cost: "The speed of the offline copy with the short switch of the online one. More moving parts than either.",
  },
};

export function MigrationPlanner() {
  const [size, setSize] = useState(1);
  const [downtimeOk, setDowntimeOk] = useState(false);
  const approach = migrationApproach({ sizeGb: SIZES[size].gb, downtimeOk });
  const chosen = APPROACHES[approach];

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="grid content-start gap-3 text-[15px]">
        <label htmlFor="plan-size" className="grid gap-1">
          How much data is there?
          <select
            id="plan-size"
            className="rounded border border-line bg-bg px-2 py-1"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          >
            {SIZES.map((s, i) => (
              <option key={s.label} value={i}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="grid gap-1.5">
          <legend className="mb-1">
            Can the app be offline while the data is copied?
          </legend>
          {[
            [true, "Yes, a maintenance window is fine"],
            [false, "No, only a few minutes at most"],
          ].map(([value, label]) => (
            <label key={String(value)} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="plan-downtime"
                id={`plan-downtime-${value ? "yes" : "no"}`}
                checked={downtimeOk === value}
                onChange={() => setDowntimeOk(value as boolean)}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
      <div
        className="rounded-lg border-[1.5px] border-accent bg-accent-soft p-3.5"
        aria-live="polite"
      >
        <div className="font-mono text-xs font-semibold text-mute uppercase">
          Use
        </div>
        <b data-testid="plan-approach" className="font-display text-[22px]">
          {chosen.name}
        </b>
        <p className="mt-1.5 text-[15px]">{chosen.how}</p>
        <p className="mt-1.5 text-[15px] text-mute">{chosen.cost}</p>
      </div>
    </div>
  );
}
