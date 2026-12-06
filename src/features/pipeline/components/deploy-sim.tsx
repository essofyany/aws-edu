"use client";

import { useState } from "react";
import { Chip, Stamp } from "@/components/ui";
import {
  breakerThreshold,
  type DeployOutcome,
  deployOutcome,
} from "../lib/deploy";

const RESULT: Record<
  DeployOutcome["result"],
  { stamp: string; good: boolean; text: string }
> = {
  completed: {
    stamp: "Completed",
    good: true,
    text: "The new tasks passed their health checks and the old ones were stopped.",
  },
  "rolled-back": {
    stamp: "Rolled back",
    good: true,
    text: "The breaker counted enough failed tasks, marked the deployment failed and started a new one with the last revision that completed. Nobody had to be awake.",
  },
  failed: {
    stamp: "Failed",
    good: false,
    text: "The breaker stopped ECS from launching more tasks, and that is all. The service still points at the broken revision until a person changes it.",
  },
  stuck: {
    stamp: "Stuck",
    good: false,
    text: "Nothing ever declares this deployment failed. ECS starts a task, it dies, ECS starts another, for as long as you let it. The workflow waits until its own timeout.",
  },
};

const SERVING: Record<DeployOutcome["serving"], string> = {
  new: "the new version",
  old: "the old version",
  nothing: "nothing: there are no healthy tasks",
};

const CHECK = "flex items-center gap-2";

export function DeploySim() {
  const [healthy, setHealthy] = useState(false);
  const [circuitBreaker, setCircuitBreaker] = useState(true);
  const [rollback, setRollback] = useState(true);
  const [first, setFirst] = useState(false);
  const [desired, setDesired] = useState(2);

  const outcome = deployOutcome({
    healthy,
    circuitBreaker,
    rollback,
    hasPrevious: !first,
  });
  const result = RESULT[outcome.result];

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="deploy-version"
          className="flex flex-wrap items-center gap-2"
        >
          The new version
          <select
            id="deploy-version"
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={healthy ? "ok" : "broken"}
            onChange={(e) => setHealthy(e.target.value === "ok")}
          >
            <option value="broken">crashes on start</option>
            <option value="ok">works</option>
          </select>
        </label>
        <label
          htmlFor="deploy-desired"
          className="flex flex-wrap items-center gap-2"
        >
          Tasks in the service
          <select
            id="deploy-desired"
            className="rounded border border-line bg-bg px-2 py-1"
            value={desired}
            onChange={(e) => setDesired(Number(e.target.value))}
          >
            {[2, 10, 25, 400].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className={CHECK}>
          <input
            type="checkbox"
            id="deploy-breaker"
            className="size-[18px]"
            checked={circuitBreaker}
            onChange={() => setCircuitBreaker(!circuitBreaker)}
          />
          Circuit breaker on
        </label>
        <label className={`${CHECK} ${circuitBreaker ? "" : "opacity-40"}`}>
          <input
            type="checkbox"
            id="deploy-rollback"
            className="size-[18px]"
            checked={rollback}
            disabled={!circuitBreaker}
            onChange={() => setRollback(!rollback)}
          />
          Roll back on failure
        </label>
        <label className={CHECK}>
          <input
            type="checkbox"
            id="deploy-first"
            className="size-[18px]"
            checked={first}
            onChange={() => setFirst(!first)}
          />
          This is the service&apos;s first deployment
        </label>
      </div>
      <div
        className="flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5"
        aria-live="polite"
      >
        <Stamp
          key={`${outcome.result}${outcome.serving}`}
          small
          allowed={result.good}
          labels={[result.stamp, result.stamp]}
          testId="deploy-stamp"
        />
        <div className="grid min-w-[200px] flex-1 gap-1.5">
          <p className="text-[15.5px]">
            <b>
              Users get{" "}
              <span data-testid="deploy-serving">
                {SERVING[outcome.serving]}
              </span>
              .
            </b>{" "}
            <span className="text-mute">{result.text}</span>
          </p>
          {circuitBreaker && !healthy && (
            <span className="justify-self-start">
              <Chip>
                trips after{" "}
                <span data-testid="deploy-threshold">
                  {breakerThreshold(desired)}
                </span>{" "}
                failed tasks
              </Chip>
            </span>
          )}
        </div>
      </div>
    </>
  );
}
