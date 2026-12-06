"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { checkJob, type Job, type LimitId } from "../lib/limits";

const SMALL: Job = {
  seconds: 2,
  memoryMb: 512,
  payloadMb: 0.1,
  invocation: "async",
  holdsConnections: false,
};

const JOBS: Record<
  string,
  { label: string; job: Job; steady?: boolean; why: string }
> = {
  resize: {
    label: "resize an image when it is uploaded",
    job: SMALL,
    why: "Short, triggered by an event, and idle most of the day. S3 calls the function for each upload, you pay for the seconds it runs, and nothing runs in between.",
  },
  queue: {
    label: "process a few thousand queue messages a day",
    job: { ...SMALL, seconds: 5 },
    why: "Lambda reads the queue for you, hands your code a batch, and scales with the backlog. No worker service to keep running for a trickle of messages.",
  },
  report: {
    label: "build a nightly report that takes 20 minutes",
    job: { ...SMALL, seconds: 20 * 60, memoryMb: 2048 },
    why: "It fits since November 2026, when the limit rose from 15 to 30 minutes. A schedule starts it once a night and you pay for those 20 minutes only.",
  },
  video: {
    label: "transcode a video for two hours",
    job: { ...SMALL, seconds: 2 * 3600, memoryMb: 4096 },
    why: "A function is stopped at 30 minutes, finished or not. Run this as a one-off ECS task, which has no time limit.",
  },
  memory: {
    label: "load a 40 GB dataset into memory",
    job: { ...SMALL, seconds: 300, memoryMb: 40_000 },
    why: "A function gets at most 10,240 MB. This needs a container or an instance sized for it.",
  },
  socket: {
    label: "keep WebSocket connections open for hours",
    job: { ...SMALL, holdsConnections: true },
    why: "A function exists for the length of one request. Something that holds clients attached for hours needs a process that stays up: a container.",
  },
  api: {
    label: "serve an API that is busy all day",
    job: { ...SMALL, seconds: 0.2, invocation: "sync" },
    steady: true,
    why: "It works, and it scales by itself. But you pay per request, and a service that is never idle has nothing to save. Past a few million requests a month an always-on container is cheaper.",
  },
};

const LIMIT_STAMP: Record<LimitId, string> = {
  time: "Too long",
  memory: "Too big",
  payload: "Too big",
  connections: "Wrong shape",
};

export function HeroFit() {
  const [id, setId] = useState("resize");
  const { job, steady, why } = JOBS[id];
  const failed = checkJob(job).find((check) => !check.ok);
  const stamp = failed
    ? LIMIT_STAMP[failed.id]
    : steady
      ? "Costs more"
      : "Good fit";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Should a function{" "}
        <select
          id="hero-job"
          aria-label="The job"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {Object.entries(JOBS).map(([key, j]) => (
            <option key={key} value={key}>
              {j.label}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={id}
          allowed={!failed && !steady}
          labels={[stamp, stamp]}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {why}
      </p>
    </div>
  );
}
