"use client";

import { useState } from "react";
import { isProcessedTwice } from "../lib/workers";

const MAX = 180;
const SELECT = "rounded border border-line bg-bg px-2 py-1";

export function TimeoutSim() {
  const [job, setJob] = useState(120);
  const [timeout, setTimeoutSeconds] = useState(30);
  const twice = isProcessedTwice(job, timeout);
  const pct = (s: number) => `${(s / MAX) * 100}%`;

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="timeout-job"
          className="flex flex-wrap items-center gap-3"
        >
          <span>
            The job takes <b data-testid="timeout-job">{job}</b> s
          </span>
          <input
            id="timeout-job"
            type="range"
            min={10}
            max={150}
            step={10}
            value={job}
            aria-label="Seconds the job takes"
            className="min-w-[120px] flex-1"
            onChange={(e) => setJob(Number(e.target.value))}
          />
        </label>
        <label htmlFor="timeout-visibility" className="flex items-center gap-2">
          Visibility timeout
          <select
            id="timeout-visibility"
            className={SELECT}
            value={timeout}
            onChange={(e) => setTimeoutSeconds(Number(e.target.value))}
          >
            {[30, 60, 120, 180].map((s) => (
              <option key={s} value={s}>
                {s} seconds{s === 30 ? " (the default)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-2">
        {[
          { name: "Worker 1", from: 0, show: true },
          { name: "Worker 2", from: timeout, show: twice },
        ].map((w) => (
          <div
            key={w.name}
            className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3 text-[14.5px]"
          >
            <b>{w.name}</b>
            <div className="relative h-7 overflow-hidden rounded border border-line bg-code">
              {w.show && (
                <i
                  className={`absolute top-0 bottom-0 rounded-sm ${w.name === "Worker 1" ? "bg-accent" : "bg-deny"}`}
                  style={{
                    left: pct(w.from),
                    width: pct(Math.min(job, MAX - w.from)),
                  }}
                />
              )}
              <span
                className="absolute top-0 bottom-0 w-[2px] bg-ink"
                style={{ left: pct(timeout) }}
                aria-hidden="true"
              />
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-mute">
        Time runs left to right, 0 to {MAX} seconds. The thin line is where the
        visibility timeout ends and the message becomes available again.
      </p>
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="timeout-result"
          className={twice ? "text-deny" : "text-allow"}
        >
          {twice ? "The job runs more than once." : "The job runs once."}
        </b>{" "}
        <span className="text-mute">
          {twice
            ? `After ${timeout} seconds the queue gives the message to a second worker, while the first is still ${job - timeout} seconds from finishing.`
            : "The worker deletes the message before the timeout ends, so no other worker ever sees it."}
        </span>
      </p>
    </>
  );
}
