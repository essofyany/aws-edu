"use client";

import { useState } from "react";
import type { PipelineInput } from "../lib/run";
import { runPipeline } from "../lib/run";
import { StageRow, VERDICTS } from "./hero-pipeline";

const EVENTS: Record<
  string,
  { label: string; event: PipelineInput["event"]; branch: string }
> = {
  pr: {
    label: "A pull request is opened",
    event: "pull_request",
    branch: "feature/login",
  },
  feature: {
    label: "A push to the branch feature/login",
    event: "push",
    branch: "feature/login",
  },
  main: { label: "A push to main (a merge)", event: "push", branch: "main" },
};

export function PipelineRunner() {
  const [eventId, setEventId] = useState("pr");
  const [testsPass, setTestsPass] = useState(true);
  const input: PipelineInput = {
    event: EVENTS[eventId].event,
    branch: EVENTS[eventId].branch,
    testsPass,
    trustMatches: true,
    newVersionHealthy: true,
    circuitBreaker: true,
  };
  const { outcome } = runPipeline(input);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label
          htmlFor="runner-event"
          className="flex flex-wrap items-center gap-2"
        >
          What happened:
          <select
            id="runner-event"
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
          >
            {Object.entries(EVENTS).map(([key, e]) => (
              <option key={key} value={key}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            id="runner-tests"
            className="size-[18px]"
            checked={testsPass}
            onChange={() => setTestsPass(!testsPass)}
          />
          The tests pass
        </label>
      </div>
      <StageRow input={input} />
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="runner-outcome"
          className={VERDICTS[outcome].good ? "text-allow" : "text-deny"}
        >
          {VERDICTS[outcome].stamp}.
        </b>{" "}
        <span className="text-mute">{VERDICTS[outcome].why}</span>
      </p>
    </>
  );
}
