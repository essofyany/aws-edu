"use client";

import { useState } from "react";
import { type Stat, statistic } from "../lib/stats";

const LATENCIES = [
  42, 45, 47, 50, 51, 53, 55, 58, 60, 62, 64, 66, 70, 75, 80, 95, 120, 180, 900,
  2400,
];

const STATS: Record<Stat, { name: string; says: string }> = {
  avg: {
    name: "Average",
    says: "No request took this long. Eighteen were much faster and two were far slower. The average describes nobody.",
  },
  p50: {
    name: "p50",
    says: "The median. Half the requests were faster than this. It is what a typical user feels.",
  },
  p90: {
    name: "p90",
    says: "One request in ten was slower than this.",
  },
  p99: {
    name: "p99",
    says: "The slowest one in a hundred. These are the users who complain, and the first sign of trouble.",
  },
  max: {
    name: "Maximum",
    says: "The single worst request. Useful for spotting an outlier, noisy as an alarm.",
  },
};

// A square-root scale keeps the fast requests visible next to the slow ones.
const height = (ms: number) => `${Math.max(4, Math.sqrt(ms / 2400) * 100)}%`;

export function StatExplorer() {
  const [stat, setStat] = useState<Stat>("avg");
  const value = statistic(LATENCIES, stat);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(STATS) as Stat[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === stat}
            onClick={() => setStat(s)}
            className={`choice rounded-full px-3.5 py-1.5 text-[15px] ${s === stat ? "font-semibold" : ""}`}
          >
            {STATS[s].name}
          </button>
        ))}
      </div>
      <div className="relative h-36 rounded-lg border border-line bg-code px-2 pt-2">
        <div className="flex h-full items-end gap-[3px]">
          {LATENCIES.map((ms) => (
            <i
              key={ms}
              title={`${ms} ms`}
              className={`flex-1 rounded-t-sm ${ms > value ? "bg-deny" : "bg-accent"}`}
              style={{ height: height(ms) }}
            />
          ))}
        </div>
        <span
          className="absolute right-0 left-0 border-t-2 border-dashed border-ink"
          style={{ bottom: height(value) }}
          aria-hidden="true"
        />
      </div>
      <p className="text-sm text-mute">
        Twenty requests in one minute, fastest to slowest. The dashed line is
        the chosen statistic, and requests above it are red.
      </p>
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="stat-value"
          className="font-display text-[22px] tabular-nums"
        >
          {STATS[stat].name}: {value} ms.
        </b>{" "}
        {STATS[stat].says}
      </p>
    </>
  );
}
