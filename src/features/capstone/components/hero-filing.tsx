"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type Failure, outcome } from "../lib/reliability";
import { FAILURES, FILING } from "./failure-text";

export function HeroFiling() {
  const [failure, setFailure] = useState<Failure>("court-down");
  const [simple, setSimple] = useState(false);
  const design = simple ? "direct" : "queued";
  const filing = FILING[outcome(failure, design).filing];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Is a filing lost when{" "}
        <select
          id="hero-failure"
          aria-label="What goes wrong"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={failure}
          onChange={(e) => setFailure(e.target.value as Failure)}
        >
          {(Object.keys(FAILURES) as Failure[]).map((key) => (
            <option key={key} value={key}>
              {FAILURES[key].label}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${failure}${design}`}
          allowed={filing.good}
          labels={[filing.stamp, filing.stamp]}
          testId="hero-stamp"
        />
      </div>
      <label className="col-span-full flex items-center gap-2 text-[15px] font-semibold">
        <input
          type="checkbox"
          id="hero-simple"
          className="size-[18px]"
          checked={simple}
          onChange={() => setSimple(!simple)}
        />
        Show the simple design instead: the API does every step inside the
        citizen&apos;s request
      </label>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {FAILURES[failure][design]}
      </p>
    </div>
  );
}
