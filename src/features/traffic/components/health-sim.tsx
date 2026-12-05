"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { healthTimeline, type TargetState } from "../lib/balancer";

const START = [
  true,
  true,
  true,
  false,
  false,
  false,
  true,
  true,
  true,
  true,
  true,
  true,
];
const SELECT = "rounded border border-line bg-bg px-2 py-1";

const STATE_STYLE: Record<TargetState, string> = {
  initial: "bg-line",
  healthy: "bg-allow",
  unhealthy: "bg-deny",
};

export function HealthSim() {
  const [results, setResults] = useState<readonly boolean[]>(START);
  const [healthyThreshold, setHealthy] = useState(5);
  const [unhealthyThreshold, setUnhealthy] = useState(2);
  const [interval, setIntervalSeconds] = useState(30);

  const states = healthTimeline(results, {
    healthyThreshold,
    unhealthyThreshold,
  });
  const servedWhileBroken = results.filter(
    (ok, i) => !ok && states[i] === "healthy",
  ).length;
  const idleWhileFine = results.filter(
    (ok, i) => ok && states[i] === "unhealthy",
  ).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="health-interval" className="flex items-center gap-2">
          Check every
          <select
            id="health-interval"
            className={SELECT}
            value={interval}
            onChange={(e) => setIntervalSeconds(Number(e.target.value))}
          >
            {[10, 30].map((s) => (
              <option key={s} value={s}>
                {s} seconds
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="health-unhealthy" className="flex items-center gap-2">
          Unhealthy after
          <select
            id="health-unhealthy"
            className={SELECT}
            value={unhealthyThreshold}
            onChange={(e) => setUnhealthy(Number(e.target.value))}
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} failures in a row
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="health-healthy" className="flex items-center gap-2">
          Healthy again after
          <select
            id="health-healthy"
            className={SELECT}
            value={healthyThreshold}
            onChange={(e) => setHealthy(Number(e.target.value))}
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} successes in a row
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[520px] grid-cols-12 gap-1.5">
          {results.map((ok, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: checks are positional in time
            <div key={i} className="grid gap-1 text-center">
              <span className="font-mono text-[11px] text-mute">
                {i * interval}s
              </span>
              <button
                type="button"
                aria-label={`Check ${i + 1}: ${ok ? "passed" : "failed"}. Click to flip.`}
                aria-pressed={ok}
                onClick={() =>
                  setResults(results.map((r, j) => (j === i ? !r : r)))
                }
                className={`cursor-pointer rounded-md border-[1.5px] py-2 font-mono text-[13px] font-semibold ${
                  ok
                    ? "border-allow bg-allow-soft text-allow"
                    : "border-deny bg-deny-soft text-deny"
                }`}
              >
                {ok ? "200" : "fail"}
              </button>
              <i
                data-state={states[i]}
                className={`h-2.5 rounded-full ${STATE_STYLE[states[i]]}`}
              />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-mute">
        Top row: what the app answered to each check (click to flip). Bar
        underneath: what the load balancer believes. Green means it sends
        traffic, red means it does not.
      </p>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="health-summary">
          {servedWhileBroken * interval} seconds of traffic went to a broken
          task, and a working task sat idle for {idleWhileFine * interval}{" "}
          seconds.
        </b>{" "}
        <span className="text-mute">
          Both delays are the price of not reacting to a single blip.
        </span>
      </p>
      <Note>
        The defaults are 30 seconds, 2 failures and 5 successes. A newly
        registered target only needs one success to start receiving traffic.
      </Note>
    </>
  );
}
