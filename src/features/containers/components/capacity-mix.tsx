"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { distributeTasks } from "../lib/sizing";

const MIXES = [
  { label: "No Spot", onDemandWeight: 1, spotWeight: 0 },
  { label: "Half Spot (1 : 1)", onDemandWeight: 1, spotWeight: 1 },
  { label: "Mostly Spot (1 : 3)", onDemandWeight: 1, spotWeight: 3 },
  { label: "All Spot (0 : 1)", onDemandWeight: 0, spotWeight: 1 },
] as const;

// Illustrative: Spot priced at 30% of regular Fargate.
const SPOT_PRICE = 0.3;
/** Stable keys for a run of identical tiles. */
const tileIds = (n: number) => Array.from({ length: n }, (_, i) => `tile-${i}`);
const TILE =
  "grid h-10 min-w-[58px] place-items-center rounded-md border-[1.5px] px-2 text-[13px] font-semibold";

export function CapacityMix() {
  const [count, setCount] = useState(8);
  const [base, setBase] = useState(2);
  const [mix, setMix] = useState(2);

  const split = distributeTasks(count, { base, ...MIXES[mix] });
  const cost = Math.round(
    ((split.onDemand + split.spot * SPOT_PRICE) / count) * 100,
  );

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="mix-count"
          className="flex flex-wrap items-center gap-3"
        >
          <span>
            Tasks: <b data-testid="mix-count">{count}</b>
          </span>
          <input
            id="mix-count"
            type="range"
            min={1}
            max={12}
            value={count}
            aria-label="Number of tasks"
            className="min-w-[120px] flex-1"
            onChange={(e) => setCount(Number(e.target.value))}
          />
        </label>
        <label htmlFor="mix-base" className="flex flex-wrap items-center gap-3">
          <span>
            Base on regular Fargate: <b data-testid="mix-base">{base}</b>
          </span>
          <input
            id="mix-base"
            type="range"
            min={0}
            max={4}
            value={base}
            aria-label="Base tasks on regular Fargate"
            className="min-w-[120px] flex-1"
            onChange={(e) => setBase(Number(e.target.value))}
          />
        </label>
        <label
          htmlFor="mix-weights"
          className="flex items-center gap-2 sm:col-span-2"
        >
          Beyond the base, split Fargate : Spot as
          <select
            id="mix-weights"
            className="rounded border border-line bg-bg px-2 py-1"
            value={mix}
            onChange={(e) => setMix(Number(e.target.value))}
          >
            {MIXES.map((m, i) => (
              <option key={m.label} value={i}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tileIds(split.onDemand).map((id) => (
          <span key={id} className={`${TILE} border-accent bg-accent-soft`}>
            Fargate
          </span>
        ))}
        {tileIds(split.spot).map((id) => (
          <span
            key={id}
            className={`${TILE} border-dashed border-allow bg-allow-soft text-allow`}
          >
            Spot
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <Chip>
          <span data-testid="mix-ondemand">{split.onDemand}</span> on Fargate
        </Chip>
        <Chip tone="allow">
          <span data-testid="mix-spot">{split.spot}</span> on Spot
        </Chip>
        <Chip>cost: {cost}% of all-Fargate</Chip>
      </div>
      <Note>
        If AWS takes back every Spot task at once, <b>{split.onDemand}</b> keep
        serving while the service starts replacements. Spot tasks get a
        two-minute warning. The 70% Spot discount used here is illustrative.
      </Note>
    </>
  );
}
