"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import {
  type Outcome,
  type PipelineInput,
  runPipeline,
  STAGES,
} from "../lib/run";

const BASE: PipelineInput = {
  event: "push",
  branch: "main",
  testsPass: true,
  trustMatches: true,
  newVersionHealthy: true,
  circuitBreaker: true,
};

const SCENARIOS: Record<string, { label: string; input: PipelineInput }> = {
  push: { label: "I merge a working change into main", input: BASE },
  pr: {
    label: "I open a pull request",
    input: { ...BASE, event: "pull_request", branch: "feature/login" },
  },
  tests: { label: "a test fails", input: { ...BASE, testsPass: false } },
  trust: {
    label: "the AWS role trusts a different branch",
    input: { ...BASE, trustMatches: false },
  },
  broken: {
    label: "the new version crashes on start",
    input: { ...BASE, newVersionHealthy: false },
  },
  stuck: {
    label: "it crashes and the circuit breaker is off",
    input: { ...BASE, newVersionHealthy: false, circuitBreaker: false },
  },
};

export const VERDICTS: Record<
  Outcome,
  { stamp: string; good: boolean; why: string }
> = {
  deployed: {
    stamp: "Deployed",
    good: true,
    why: "Every stage passed: the tests, the login to AWS, the image build, a new task definition revision, and healthy new tasks. Users are on the new version a few minutes after the merge.",
  },
  "tested-only": {
    stamp: "Tested only",
    good: true,
    why: "The tests ran and that is all. The deploy job runs only for pushes to main, so unreviewed code never gets near AWS.",
  },
  stopped: {
    stamp: "Stopped",
    good: false,
    why: "The pipeline stopped at the first stage. Nothing was built and nothing was sent to AWS. Production is untouched.",
  },
  denied: {
    stamp: "Denied",
    good: false,
    why: "The job asked AWS for credentials and was refused, because the role's trust policy did not match where the job came from. Nothing was pushed or changed.",
  },
  "rolled-back": {
    stamp: "Rolled back",
    good: true,
    why: "The new tasks kept failing, so ECS gave up on the deployment and returned to the last version that worked. The old tasks served users the whole time. The workflow run ends red.",
  },
  stuck: {
    stamp: "Stuck",
    good: false,
    why: "ECS keeps starting new tasks that keep crashing, with no limit. The old tasks still serve users, but the deployment never ends and the workflow waits until it times out.",
  },
};

const DOT: Record<string, string> = {
  passed: "border-allow bg-allow-soft text-allow",
  failed: "border-deny bg-deny-soft text-deny",
  skipped: "border-dashed border-line text-mute opacity-60",
};

export function StageRow({ input }: { input: PipelineInput }) {
  const { stages } = runPipeline(input);
  return (
    <ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
      {stages.map((stage, i) => (
        <li
          key={stage.id}
          data-stage={stage.id}
          data-status={stage.status}
          className={`rounded-md border-[1.5px] px-2 py-1.5 text-[13px] ${DOT[stage.status]}`}
        >
          <span className="font-mono text-[11px]">{i + 1}</span>{" "}
          <b className="font-semibold">{STAGES[i].name}</b>
          <span className="block font-mono text-[11px]">{stage.status}</span>
        </li>
      ))}
    </ol>
  );
}

export function HeroPipeline() {
  const [id, setId] = useState("push");
  const { input } = SCENARIOS[id];
  const verdict = VERDICTS[runPipeline(input).outcome];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        What reaches production when{" "}
        <select
          id="hero-scenario"
          aria-label="What happens"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {Object.entries(SCENARIOS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={id}
          allowed={verdict.good}
          labels={[verdict.stamp, verdict.stamp]}
          testId="hero-stamp"
        />
      </div>
      <div className="col-span-full">
        <StageRow input={input} />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {verdict.why}
      </p>
    </div>
  );
}
