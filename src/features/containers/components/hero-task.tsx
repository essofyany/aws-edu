"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type FaultId, launchTask, setupWithFault } from "../lib/task-launch";

export const TASK_LABELS = ["Running", "Stopped"] as const;

type Scenario = FaultId | "none";

const SCENARIOS: Record<Scenario, string> = {
  none: "everything is set up right",
  role: "the execution role is missing",
  network: "the task has no route to ECR",
  image: "the image tag does not exist",
  arch: "the image was built for the wrong CPU",
  process: "the app crashes on start",
  memory: "the app needs more memory than the task has",
  health: "the load balancer health check fails",
};

export function HeroTask() {
  const [scenario, setScenario] = useState<Scenario>("network");
  const result = launchTask(setupWithFault(scenario));
  const deciding = result.checks.at(-1);

  return (
    <div className="grid items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        What happens to my task if{" "}
        <select
          id="hero-scenario"
          aria-label="Scenario"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as Scenario)}
        >
          {(Object.keys(SCENARIOS) as Scenario[]).map((s) => (
            <option key={s} value={s}>
              {SCENARIOS[s]}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={scenario}
          allowed={result.running}
          labels={TASK_LABELS}
          testId="hero-stamp"
        />
      </div>
      <div className="col-span-full grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <p className="max-w-none">
          {result.running
            ? `All ${result.checks.length} start-up stages pass. The task is running and receiving traffic.`
            : `Stage ${result.checks.length} of 7 fails. ${deciding?.detail.replace(/^No\. /, "")}`}
        </p>
        {result.error && (
          <code
            data-testid="hero-error"
            className="block px-2.5 py-1.5 break-words"
          >
            {result.error}
          </code>
        )}
      </div>
    </div>
  );
}
