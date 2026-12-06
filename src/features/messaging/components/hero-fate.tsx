"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";

interface Fate {
  label: string;
  stamp: string;
  good: boolean;
  why: string;
}

const FATES: Record<string, Fate> = {
  crash: {
    label: "the worker crashes halfway through",
    stamp: "Retried",
    good: true,
    why: "The worker never deleted the message, so it was only hidden, not gone. When its visibility timeout runs out it reappears, and another worker takes it.",
  },
  down: {
    label: "every worker is down for an hour",
    stamp: "Waiting",
    good: true,
    why: "The queue holds it. Nothing is lost while nobody is listening, for four days by default and up to fourteen.",
  },
  poison: {
    label: "the message makes the worker fail every time",
    stamp: "Set aside",
    good: true,
    why: "After a set number of failed attempts it is moved to a dead-letter queue, where it waits for a person to look, and stops blocking the workers.",
  },
  slow: {
    label: "the job takes longer than the visibility timeout",
    stamp: "Done twice",
    good: false,
    why: "The queue assumes the first worker died and hands the message to a second one while the first is still busy. Both finish. Your code must cope with that.",
  },
  forgotten: {
    label: "nobody reads the queue for three weeks",
    stamp: "Lost",
    good: false,
    why: "A queue is a buffer, not an archive. Messages older than the retention period, fourteen days at most, are deleted.",
  },
  direct: {
    label: "there is no queue, only a direct call to a service that is down",
    stamp: "Lost",
    good: false,
    why: "The call fails and the request is gone, unless the caller retries. This is the problem a queue exists to solve.",
  },
};

export function HeroFate() {
  const [id, setId] = useState("crash");
  const fate = FATES[id];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        What happens to a message if{" "}
        <select
          id="hero-fate"
          aria-label="What goes wrong"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {Object.entries(FATES).map(([key, f]) => (
            <option key={key} value={key}>
              {f.label}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={id}
          allowed={fate.good}
          labels={[fate.stamp, fate.stamp]}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {fate.why}
      </p>
    </div>
  );
}
