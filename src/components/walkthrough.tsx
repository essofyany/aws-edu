"use client";

import { useState } from "react";

export interface Actor {
  name: string;
  note: string;
}

export interface WalkStep {
  /** Index of the actor that is busy during this step. */
  actor: number;
  title: string;
  text: string;
  /** What travels on the wire at this moment. */
  wire: string;
}

export function Walkthrough({
  actors,
  steps,
}: {
  actors: readonly Actor[];
  steps: readonly WalkStep[];
}) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;

  return (
    <>
      <div
        className="grid gap-2.5"
        style={{
          gridTemplateColumns: `repeat(${actors.length}, minmax(0, 1fr))`,
        }}
      >
        {actors.map((a, i) => (
          <div
            key={a.name}
            className={`rounded-lg border-[1.5px] p-2.5 text-center motion-safe:transition-all motion-safe:duration-200 sm:p-3 ${
              i === step.actor
                ? "-translate-y-[3px] border-accent bg-accent-soft"
                : "border-line bg-bg"
            }`}
          >
            <b className="block font-display text-[15px] sm:text-base">
              {a.name}
            </b>
            <span className="text-[13px] text-mute">{a.note}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {steps.map((s, i) => (
          <i
            key={s.title}
            className={`h-[5px] w-[26px] rounded-sm ${i <= index ? "bg-accent" : "bg-line"}`}
          />
        ))}
      </div>
      <div aria-live="polite">
        <h3 className="mb-1.5 text-[21px] font-bold">
          {index + 1}. {step.title}
        </h3>
        <p>{step.text}</p>
      </div>
      <div className="min-h-[3.4em] rounded-lg border border-dashed border-line bg-code px-3 py-2.5 font-mono text-[13.5px] font-medium break-words">
        {step.wire}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIndex(last ? 0 : index + 1)}
        >
          {last ? "Replay" : "Next step"}
        </button>
      </div>
    </>
  );
}
