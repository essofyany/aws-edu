"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { concurrencyNeeded, throttledShare } from "../lib/concurrency";

const SELECT = "rounded border border-line bg-bg px-2 py-1";
const LIMITS: readonly [number, string][] = [
  [1000, "the account default, 1,000"],
  [100, "reserved for this function: 100"],
  [20, "reserved for this function: 20"],
];

export function ConcurrencySim() {
  const [rps, setRps] = useState(100);
  const [ms, setMs] = useState(200);
  const [limit, setLimit] = useState(1000);

  const needed = concurrencyNeeded(rps, ms);
  const running = Math.min(needed, limit);
  const refused = Math.round(throttledShare(needed, limit) * 100);

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label htmlFor="conc-rps" className="flex flex-wrap items-center gap-3">
          <span>
            Requests a second: <b data-testid="conc-rps">{rps}</b>
          </span>
          <input
            id="conc-rps"
            type="range"
            min={0}
            max={1000}
            step={50}
            value={rps}
            aria-label="Requests per second"
            className="min-w-[120px] flex-1"
            onChange={(e) => setRps(Number(e.target.value))}
          />
        </label>
        <label htmlFor="conc-ms" className="flex flex-wrap items-center gap-2">
          Each takes
          <select
            id="conc-ms"
            className={SELECT}
            value={ms}
            onChange={(e) => setMs(Number(e.target.value))}
          >
            {[50, 200, 1000, 3000].map((v) => (
              <option key={v} value={v}>
                {v < 1000 ? `${v} ms` : `${v / 1000} s`}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="conc-limit"
          className="flex flex-wrap items-center gap-2 sm:col-span-2"
        >
          Concurrency limit
          <select
            id="conc-limit"
            className={`${SELECT} max-w-full`}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            {LIMITS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="h-7 overflow-hidden rounded border border-line bg-code"
        aria-hidden="true"
      >
        <i
          className={`block h-full rounded-sm ${refused > 0 ? "bg-deny" : "bg-accent"}`}
          style={{ width: `${Math.min(100, (needed / limit) * 100)}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <Chip>
          environments needed: <span data-testid="conc-needed">{needed}</span>
        </Chip>
        <Chip tone="allow">
          running: <span data-testid="conc-running">{running}</span>
        </Chip>
        <Chip tone={refused > 0 ? "deny" : "neutral"}>
          refused: <span data-testid="conc-refused">{refused}%</span>
        </Chip>
      </div>
      <Note>
        {refused > 0
          ? "Requests beyond the limit are throttled: a synchronous caller gets an error, an asynchronous event waits and is retried. A reserved limit is also a brake you set on purpose."
          : `Each of the ${running} environments holds its own database connection. That is the number your database sees, and it moves with traffic. A reserved limit caps it.`}
      </Note>
    </>
  );
}
