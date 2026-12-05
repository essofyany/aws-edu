"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import {
  type Action,
  billing,
  type DisruptiveAction,
  fate,
  type InstanceState,
  nextState,
  type Thing,
} from "../lib/lifecycle";

const STATES: readonly InstanceState[] = ["running", "stopped", "terminated"];
const BUTTONS: readonly (readonly [Action, string])[] = [
  ["reboot", "Reboot"],
  ["stop", "Stop"],
  ["start", "Start"],
  ["terminate", "Terminate"],
];
const WATCHED: readonly (readonly [Thing, string])[] = [
  ["rootVolume", "Root disk (EBS)"],
  ["instanceStore", "Instance store"],
  ["memory", "Memory"],
  ["publicIp", "Public IP"],
];
const publicIp = (n: number) => `54.72.10.${14 + n * 37}`;

export function LifecycleMachine() {
  const [state, setState] = useState<InstanceState>("running");
  const [last, setLast] = useState<Action | null>(null);
  const [starts, setStarts] = useState(0);
  const bill = billing(state);

  function act(action: Action) {
    const next = nextState(state, action);
    if (!next) return;
    setState(next);
    setLast(action);
    if (action === "start") setStarts(starts + 1);
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5">
        {STATES.map((s) => (
          <div
            key={s}
            className={`rounded-lg border-[1.5px] p-3 text-center ${
              s === state
                ? "border-accent bg-accent-soft"
                : "border-line bg-bg opacity-60"
            }`}
          >
            <b className="font-display capitalize">{s}</b>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {BUTTONS.map(([action, label]) => (
          <button
            key={action}
            type="button"
            className="btn"
            disabled={nextState(state, action) === null}
            onClick={() => act(action)}
          >
            {label}
          </button>
        ))}
        {state === "terminated" && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setState("running");
              setLast(null);
              setStarts(starts + 1);
            }}
          >
            Launch a new one
          </button>
        )}
      </div>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-2.5">
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            Compute charge
          </dt>
          <dd
            data-testid="bill-compute"
            className="font-display text-xl font-bold"
          >
            {bill.compute ? "Running up" : "Paused"}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            Disk charge (EBS)
          </dt>
          <dd
            data-testid="bill-storage"
            className="font-display text-xl font-bold"
          >
            {bill.storage ? "Running up" : "Ended"}
          </dd>
        </div>
        <div className="rounded-lg border border-line bg-bg p-3">
          <dt className="font-mono text-xs font-semibold text-mute uppercase">
            Public IP
          </dt>
          <dd
            data-testid="public-ip"
            className="font-mono text-lg font-semibold"
          >
            {state === "running" ? publicIp(starts) : "none"}
          </dd>
        </div>
      </dl>
      <div aria-live="polite">
        {last === null ? (
          <p className="text-[15px] text-mute">
            The server is running. Try Stop, then Start, and watch the public
            IP.
          </p>
        ) : last === "start" ? (
          <p className="text-[15px] text-mute">
            <b className="text-ink">Started.</b> The instance may now be on a
            different physical host. Its EBS disks are reattached and it has a
            new public IP.
          </p>
        ) : (
          <div className="grid gap-1.5">
            {WATCHED.map(([thing, label]) => {
              const f = fate(last as DisruptiveAction, thing);
              return (
                <div
                  key={thing}
                  className="flex flex-wrap items-baseline gap-2 text-[15px]"
                >
                  <Chip tone={f.kept ? "allow" : "deny"}>
                    {f.kept ? "kept" : "lost"}
                  </Chip>
                  <b>{label}.</b>
                  <span className="text-mute">{f.why}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
