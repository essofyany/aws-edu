"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { rollingDeployment } from "../lib/sizing";

const DESIRED = 4;
const SELECT = "rounded border border-line bg-bg px-2 py-1";
/** Stable keys for a run of identical tiles. */
const tileIds = (n: number) => Array.from({ length: n }, (_, i) => `tile-${i}`);
const TILE =
  "grid size-9 place-items-center rounded-md border-[1.5px] font-mono text-[12.5px] font-semibold";

function Tiles({ old, fresh }: { old: number; fresh: number }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {tileIds(old).map((id) => (
        <i
          key={id}
          className={`${TILE} border-line bg-code not-italic text-mute`}
        >
          v1
        </i>
      ))}
      {tileIds(fresh).map((id) => (
        <i
          key={id}
          className={`${TILE} border-accent bg-accent-soft not-italic`}
        >
          v2
        </i>
      ))}
    </span>
  );
}

export function DeploymentSim() {
  const [min, setMin] = useState(100);
  const [max, setMax] = useState(200);
  const deployment = rollingDeployment(DESIRED, min, max);
  const ROW =
    "grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 border-b border-line py-2 text-[15px]";

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="deploy-min" className="flex items-center gap-2">
          Minimum healthy
          <select
            id="deploy-min"
            className={SELECT}
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
          >
            {[50, 75, 100].map((v) => (
              <option key={v} value={v}>
                {v}%
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="deploy-max" className="flex items-center gap-2">
          Maximum
          <select
            id="deploy-max"
            className={SELECT}
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
          >
            {[100, 150, 200].map((v) => (
              <option key={v} value={v}>
                {v}%
              </option>
            ))}
          </select>
        </label>
        <span className="text-mute">Service wants {DESIRED} tasks</span>
      </div>
      <div data-testid="deploy-steps">
        <div className={ROW}>
          <b>Before</b>
          <Tiles old={DESIRED} fresh={0} />
        </div>
        {deployment.steps.map((step, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: steps are positional
          <div key={i} className={ROW}>
            <span>
              <b>{step.action === "start" ? "Start" : "Stop"}</b> {step.count}{" "}
              {step.action === "start" ? "new" : "old"}
            </span>
            <Tiles old={step.old} fresh={step.fresh} />
          </div>
        ))}
      </div>
      <p
        data-testid="deploy-summary"
        className="text-[15.5px]"
        aria-live="polite"
      >
        {deployment.stuck ? (
          <b className="text-deny">
            Stuck. It may not go above {DESIRED} tasks to start a new one, nor
            below {DESIRED} to stop an old one, so nothing can ever change.
          </b>
        ) : (
          <>
            <b>
              Done in {deployment.steps.length} moves. Peak of {deployment.peak}{" "}
              tasks, never fewer than {deployment.lowest}.
            </b>{" "}
            <span className="text-mute">
              {deployment.peak > DESIRED
                ? "Full capacity throughout, at the price of running extra tasks for a few minutes."
                : "No extra tasks to pay for, but users are served by fewer tasks while it rolls."}
            </span>
          </>
        )}
      </p>
      <Note>
        A new task only counts once it is healthy, and an old one is drained
        before it stops. If new tasks keep failing, the deployment circuit
        breaker stops the rollout and returns to the last version that worked.
      </Note>
    </>
  );
}
