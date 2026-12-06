"use client";

import { useState } from "react";
import { type Check, CheckList } from "@/components/check-list";
import { checkJob, fits, type Job, LIMITS, type LimitId } from "../lib/limits";

const SELECT = "rounded border border-line bg-bg px-2 py-1";

const TIMES: readonly [number, string][] = [
  [2, "2 seconds"],
  [300, "5 minutes"],
  [1200, "20 minutes"],
  [1800, "30 minutes"],
  [7200, "2 hours"],
];
const MEMORY = [512, 3008, 10_240, 32_000] as const;
const PAYLOADS = [0.1, 0.8, 4, 8] as const;

export function LimitChecker() {
  const [job, setJob] = useState<Job>({
    seconds: 1200,
    memoryMb: 512,
    payloadMb: 4,
    invocation: "async",
    holdsConnections: false,
  });
  const set = (patch: Partial<Job>) => setJob({ ...job, ...patch });
  const payloadLimit =
    job.invocation === "sync" ? LIMITS.syncPayloadMb : LIMITS.asyncPayloadMb;

  const text: Record<LimitId, { question: string; ok: string; fail: string }> =
    {
      time: {
        question: "Does it finish within 30 minutes?",
        ok: "Yes. Set the function's timeout a little above the longest normal run.",
        fail: "No. Lambda stops the run at 30 minutes, whatever state it is in. Use an ECS task, or split the work into steps.",
      },
      memory: {
        question: "Does it fit in 10,240 MB of memory?",
        ok: "Yes. Remember that more memory also means more CPU.",
        fail: "No. 10,240 MB is the most a function can have.",
      },
      payload: {
        question: `Is the event at most ${payloadLimit} MB?`,
        ok: "Yes.",
        fail: `No. ${job.invocation === "sync" ? "A synchronous call carries at most 6 MB each way." : "An asynchronous event carries at most 1 MB."} Put the data in S3 and send its key.`,
      },
      connections: {
        question: "Is each request independent?",
        ok: "Yes. Nothing has to stay attached between calls.",
        fail: "No. A function cannot hold clients connected between calls. That needs a process that stays up.",
      },
    };
  const checks: Check[] = checkJob(job).map((check) => ({
    id: check.id,
    question: text[check.id].question,
    ok: check.ok,
    detail: check.ok ? text[check.id].ok : text[check.id].fail,
  }));
  const ok = fits(job);

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="limit-time"
          className="flex flex-wrap items-center gap-2"
        >
          One run takes
          <select
            id="limit-time"
            className={SELECT}
            value={job.seconds}
            onChange={(e) => set({ seconds: Number(e.target.value) })}
          >
            {TIMES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="limit-memory"
          className="flex flex-wrap items-center gap-2"
        >
          It needs
          <select
            id="limit-memory"
            className={SELECT}
            value={job.memoryMb}
            onChange={(e) => set({ memoryMb: Number(e.target.value) })}
          >
            {MEMORY.map((value) => (
              <option key={value} value={value}>
                {value.toLocaleString("en-US")} MB
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="limit-invocation"
          className="flex flex-wrap items-center gap-2"
        >
          It is called
          <select
            id="limit-invocation"
            className={SELECT}
            value={job.invocation}
            onChange={(e) =>
              set({ invocation: e.target.value as Job["invocation"] })
            }
          >
            <option value="async">asynchronously (an event)</option>
            <option value="sync">synchronously (a request)</option>
          </select>
        </label>
        <label
          htmlFor="limit-payload"
          className="flex flex-wrap items-center gap-2"
        >
          with an input of
          <select
            id="limit-payload"
            className={SELECT}
            value={job.payloadMb}
            onChange={(e) => set({ payloadMb: Number(e.target.value) })}
          >
            {PAYLOADS.map((value) => (
              <option key={value} value={value}>
                {value} MB
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            id="limit-connections"
            className="size-[18px]"
            checked={job.holdsConnections}
            onChange={() => set({ holdsConnections: !job.holdsConnections })}
          />
          It keeps clients connected
        </label>
      </div>
      <CheckList checks={checks} />
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="limit-verdict"
          className={ok ? "text-allow" : "text-deny"}
        >
          {ok ? "It fits in a function." : "It does not fit in a function."}
        </b>
      </p>
    </>
  );
}
