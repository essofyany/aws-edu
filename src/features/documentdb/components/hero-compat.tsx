"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type Engine, featureById, type Status, statusOn } from "../lib/compat";

export const STATUS: Record<
  Status,
  { label: string; tone: "allow" | "neutral" | "deny" }
> = {
  works: { label: "works as is", tone: "allow" },
  change: { label: "needs a change", tone: "neutral" },
  no: { label: "not supported", tone: "deny" },
};

const STAMP: Record<Status, string> = {
  works: "Works",
  change: "Change it",
  no: "Unsupported",
};

const CHOICES: readonly (readonly [string, string])[] = [
  ["crud", "my ordinary queries and updates"],
  ["retryable-writes", "my driver's default settings"],
  ["laptop", "connecting from my laptop"],
  ["transactions", "my multi-document transactions"],
  ["insert-order", "code that relies on insertion order"],
  ["change-streams", "my change streams"],
  ["admin-db", "scripts that read the admin database"],
  ["dump-restore", "mongodump and mongorestore"],
];

export function HeroCompat() {
  const [id, setId] = useState("retryable-writes");
  const [engine, setEngine] = useState<Engine>("5.0");
  const feature = featureById(id);
  const status = statusOn(feature, engine);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Will{" "}
        <select
          id="hero-feature"
          aria-label="Part of the app"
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
        still work on DocumentDB{" "}
        <select
          id="hero-engine"
          aria-label="Engine version"
          className="rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={engine}
          onChange={(e) => setEngine(e.target.value as Engine)}
        >
          <option value="5.0">5.0</option>
          <option value="8.0">8.0</option>
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${id}-${engine}`}
          allowed={status === "works"}
          labels={[STAMP[status], STAMP[status]]}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <b className="text-ink">{feature.text}:</b> {feature.how}
      </p>
    </div>
  );
}
