"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { signalById, type Visibility } from "../lib/signals";

export const VISIBILITY: Record<
  Visibility,
  { label: string; tone: "allow" | "neutral" | "deny" }
> = {
  default: { label: "there by default", tone: "allow" },
  switch: { label: "must be turned on", tone: "neutral" },
  build: { label: "you must build it", tone: "neutral" },
  never: { label: "not possible", tone: "deny" },
};

const CHOICES: readonly (readonly [string, string])[] = [
  ["ec2-memory", "the memory use of an EC2 instance"],
  ["ec2-cpu", "the CPU use of an EC2 instance"],
  ["ecs-task", "the memory of one Fargate task"],
  ["ecs-files", "a log file inside a container"],
  ["fargate-host", "the machine under a Fargate task"],
  ["s3-object-access", "who downloaded an S3 object"],
  ["elb-metrics", "the error rate at the load balancer"],
  ["app-business", "orders per minute"],
  ["aws-api", "who changed a security group"],
];

const SIGHT_LABELS = ["Visible", "Blind spot"] as const;

export function HeroSignal() {
  const [id, setId] = useState("ec2-memory");
  const signal = signalById(id);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Can I see{" "}
        <select
          id="hero-signal"
          aria-label="Signal"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {CHOICES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>{" "}
        without setting anything up?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={id}
          allowed={signal.visibility === "default"}
          labels={SIGHT_LABELS}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <b className="text-ink" data-testid="hero-visibility">
          {VISIBILITY[signal.visibility].label.replace(/^./, (c) =>
            c.toUpperCase(),
          )}
          .
        </b>{" "}
        {signal.how}
      </p>
    </div>
  );
}
