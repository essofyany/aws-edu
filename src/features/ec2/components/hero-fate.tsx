"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type DisruptiveAction, fate, type Thing } from "../lib/lifecycle";

export const FATE_LABELS = ["Kept", "Lost"] as const;

const ACTIONS: Record<DisruptiveAction, string> = {
  reboot: "reboot",
  stop: "stop",
  terminate: "terminate",
};

export const THINGS: Record<Thing, string> = {
  rootVolume: "its root disk",
  dataVolume: "an extra data disk",
  instanceStore: "files on its instance store",
  memory: "what is in memory",
  publicIp: "its public IP address",
  elasticIp: "its Elastic IP address",
  privateIp: "its private IP address",
};

const SELECT =
  "max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]";

export function HeroFate() {
  const [action, setAction] = useState<DisruptiveAction>("stop");
  const [thing, setThing] = useState<Thing>("publicIp");
  const result = fate(action, thing);

  return (
    <div className="grid items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        If I{" "}
        <select
          id="hero-action"
          aria-label="Action"
          className={SELECT}
          value={action}
          onChange={(e) => setAction(e.target.value as DisruptiveAction)}
        >
          {(Object.keys(ACTIONS) as DisruptiveAction[]).map((a) => (
            <option key={a} value={a}>
              {ACTIONS[a]}
            </option>
          ))}
        </select>{" "}
        my server, what happens to{" "}
        <select
          id="hero-thing"
          aria-label="Thing"
          className={SELECT}
          value={thing}
          onChange={(e) => setThing(e.target.value as Thing)}
        >
          {(Object.keys(THINGS) as Thing[]).map((t) => (
            <option key={t} value={t}>
              {THINGS[t]}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${action}-${thing}`}
          allowed={result.kept}
          labels={FATE_LABELS}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {result.why}
      </p>
    </div>
  );
}
