"use client";

import { useState } from "react";
import {
  CLASSES,
  classOnDay,
  LIFECYCLE_DAYS,
  type LifecycleRules,
  type LifecycleStage,
  relativeCostToDay,
} from "../lib/storage-class";

const MAX_DAY = 400;
const NO_RULES: LifecycleRules = {
  toIa: false,
  toGlacier: false,
  expire: false,
};

const RULES: readonly (readonly [keyof LifecycleRules, string])[] = [
  ["toIa", `After ${LIFECYCLE_DAYS.toIa} days, move to Standard-IA`],
  [
    "toGlacier",
    `After ${LIFECYCLE_DAYS.toGlacier} days, move to Glacier Flexible Retrieval`,
  ],
  ["expire", `After ${LIFECYCLE_DAYS.expire} days, delete`],
];

const STAGE: Record<LifecycleStage, { name: string; bar: string }> = {
  standard: { name: "S3 Standard", bar: "bg-accent" },
  "standard-ia": {
    name: CLASSES["standard-ia"].name,
    bar: "bg-accent opacity-60",
  },
  "glacier-flexible": {
    name: CLASSES["glacier-flexible"].name,
    bar: "bg-accent opacity-25",
  },
  deleted: { name: "Deleted", bar: "bg-transparent" },
};

const EDGES = [
  0,
  LIFECYCLE_DAYS.toIa,
  LIFECYCLE_DAYS.toGlacier,
  LIFECYCLE_DAYS.expire,
  MAX_DAY,
];

export function LifecycleTimeline() {
  const [rules, setRules] = useState<LifecycleRules>({
    toIa: true,
    toGlacier: true,
    expire: false,
  });
  const [day, setDay] = useState(120);

  const stage = classOnDay(rules, day);
  const withRules = relativeCostToDay(rules, day);
  const without = relativeCostToDay(NO_RULES, day);
  const saved = without > 0 ? Math.round((1 - withRules / without) * 100) : 0;

  return (
    <>
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
          Lifecycle rules on the bucket
        </legend>
        {RULES.map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-[15px]">
            <input
              type="checkbox"
              id={`lifecycle-${key}`}
              className="size-[18px]"
              checked={rules[key]}
              onChange={() => setRules({ ...rules, [key]: !rules[key] })}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div>
        <div className="relative">
          <div className="flex h-7 overflow-hidden rounded border border-line bg-code">
            {EDGES.slice(0, -1).map((from, i) => (
              <i
                key={from}
                className={`block h-full ${STAGE[classOnDay(rules, from)].bar}`}
                style={{ width: `${((EDGES[i + 1] - from) / MAX_DAY) * 100}%` }}
              />
            ))}
          </div>
          <span
            className="absolute -top-1 -bottom-1 w-[3px] rounded bg-ink"
            style={{ left: `${(day / MAX_DAY) * 100}%` }}
            aria-hidden="true"
          />
        </div>
        <input
          id="lifecycle-day"
          type="range"
          min={0}
          max={MAX_DAY}
          step={5}
          value={day}
          aria-label="Days since upload"
          className="mt-2 w-full"
          onChange={(e) => setDay(Number(e.target.value))}
        />
      </div>
      <dl
        className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5"
        aria-live="polite"
      >
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            Age of the object
          </dt>
          <dd className="font-display text-xl font-bold tabular-nums">
            {day} days
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            It is now in
          </dt>
          <dd
            data-testid="lifecycle-stage"
            className="font-display text-xl font-bold"
          >
            {STAGE[stage].name}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            Storage cost so far
          </dt>
          <dd
            data-testid="lifecycle-saved"
            className="font-display text-xl font-bold tabular-nums"
          >
            {saved}% lower
          </dd>
          <span className="text-sm text-mute">than leaving it in Standard</span>
        </div>
      </dl>
    </>
  );
}
