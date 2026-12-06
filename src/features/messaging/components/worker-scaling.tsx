"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { backlogAfter, workersNeeded } from "../lib/workers";

const MINUTES = 10;
const MAX_TILES = 24;

export function WorkerScaling() {
  const [perMinute, setPerMinute] = useState(120);
  const [secondsEach, setSecondsEach] = useState(5);
  const [fixed, setFixed] = useState(2);
  const [auto, setAuto] = useState(false);

  const needed = workersNeeded(perMinute, secondsEach);
  const workers = auto ? needed : fixed;
  const backlog = backlogAfter(MINUTES, perMinute, secondsEach, workers);
  const keepingUp = backlog === 0;

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="scale-rate"
          className="flex flex-wrap items-center gap-3"
        >
          <span>
            Messages arriving: <b data-testid="scale-rate">{perMinute}</b> a
            minute
          </span>
          <input
            id="scale-rate"
            type="range"
            min={0}
            max={300}
            step={20}
            value={perMinute}
            aria-label="Messages per minute"
            className="min-w-[120px] flex-1"
            onChange={(e) => setPerMinute(Number(e.target.value))}
          />
        </label>
        <label htmlFor="scale-seconds" className="flex items-center gap-2">
          Each takes
          <select
            id="scale-seconds"
            className="rounded border border-line bg-bg px-2 py-1"
            value={secondsEach}
            onChange={(e) => setSecondsEach(Number(e.target.value))}
          >
            {[1, 2, 5, 10].map((s) => (
              <option key={s} value={s}>
                {s} second{s === 1 ? "" : "s"}
              </option>
            ))}
          </select>
          to process
        </label>
        <label
          htmlFor="scale-fixed"
          className={`flex flex-wrap items-center gap-3 ${auto ? "opacity-40" : ""}`}
        >
          <span>Worker tasks: {fixed}</span>
          <input
            id="scale-fixed"
            type="range"
            min={1}
            max={10}
            value={fixed}
            disabled={auto}
            aria-label="Number of worker tasks"
            className="min-w-[120px] flex-1"
            onChange={(e) => setFixed(Number(e.target.value))}
          />
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            id="scale-auto"
            className="size-[18px]"
            checked={auto}
            onChange={() => setAuto(!auto)}
          />
          Scale on queue backlog
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {workers === 0 ? (
          <span className="rounded-md border-[1.5px] border-dashed border-line px-3 py-2 text-[13.5px] text-mute">
            no tasks running
          </span>
        ) : (
          Array.from(
            { length: Math.min(workers, MAX_TILES) },
            (_, i) => `worker-${i + 1}`,
          ).map((id) => (
            <span
              key={id}
              className={`rounded-md border-[1.5px] px-2 py-2 font-mono text-[12.5px] ${
                keepingUp
                  ? "border-accent bg-accent-soft"
                  : "border-deny bg-deny-soft"
              }`}
            >
              {id}
            </span>
          ))
        )}
        {workers > MAX_TILES && (
          <span className="rounded-md border-[1.5px] border-dashed border-line px-2 py-2 font-mono text-[12.5px] text-mute">
            +{workers - MAX_TILES} more
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <b
          data-testid="scale-status"
          className={`font-display text-[24px] font-extrabold ${keepingUp ? "text-allow" : "text-deny"}`}
        >
          {keepingUp ? "Keeping up" : "Falling behind"}
        </b>
        <Chip>
          <span data-testid="scale-workers">{workers}</span> running, {needed}{" "}
          needed
        </Chip>
        <Chip tone={keepingUp ? "allow" : "deny"}>
          <span data-testid="scale-backlog">{backlog}</span> waiting after{" "}
          {MINUTES} minutes
        </Chip>
      </div>
      <Note>
        {auto
          ? "The service follows the queue: more messages waiting per task means more tasks, and an empty queue lets it shrink again, even to zero. The queue absorbs the minute or two it takes new tasks to start."
          : "With a fixed number of workers, a busy hour builds a backlog that takes long after the rush to clear, and a quiet night pays for idle tasks. Turn on scaling and move the first slider."}
      </Note>
    </>
  );
}
