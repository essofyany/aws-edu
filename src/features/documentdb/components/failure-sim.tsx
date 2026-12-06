"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { afterFailure, type FailureEvent } from "../lib/cluster";

const ZONES = ["a", "b", "c"] as const;
const EVENTS: Record<FailureEvent, string> = {
  primary: "The primary instance crashes",
  "primary-zone": "Zone a goes dark",
  "replica-zone": "Zone c goes dark",
};
const WRITES = {
  unaffected: { text: "Writes carry on", tone: "text-allow" },
  brief: { text: "Writes pause briefly", tone: "text-allow" },
  minutes: { text: "Down for minutes", tone: "text-deny" },
  down: { text: "Down until you act", tone: "text-deny" },
} as const;

export function FailureSim() {
  const [replicas, setReplicas] = useState(0);
  const [event, setEvent] = useState<FailureEvent | null>(null);
  const outcome = event ? afterFailure(replicas, event) : null;

  // Primary in zone a, replicas in b then c.
  const instanceIn = (zone: (typeof ZONES)[number]) =>
    zone === "a"
      ? "primary"
      : (zone === "b" && replicas >= 1) || (zone === "c" && replicas >= 2)
        ? "replica"
        : null;
  const zoneDown = (zone: string) =>
    (event === "primary-zone" && zone === "a") ||
    (event === "replica-zone" && zone === "c");
  const promoted = outcome?.writes === "brief";

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="failure-replicas" className="flex items-center gap-2">
          Replicas
          <select
            id="failure-replicas"
            className="rounded border border-line bg-bg px-2 py-1"
            value={replicas}
            onChange={(e) => {
              setReplicas(Number(e.target.value));
              setEvent(null);
            }}
          >
            <option value={0}>none (one instance)</option>
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
        </label>
        {(Object.keys(EVENTS) as FailureEvent[]).map((e) => (
          <button
            key={e}
            type="button"
            className="btn"
            aria-pressed={event === e}
            onClick={() => setEvent(e)}
          >
            {EVENTS[e]}
          </button>
        ))}
        <button type="button" className="btn" onClick={() => setEvent(null)}>
          Repair
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {ZONES.map((zone) => {
          const instance = instanceIn(zone);
          const down = zoneDown(zone);
          const crashed = instance === "primary" && event === "primary";
          const nowPrimary = promoted && zone === "b";
          return (
            <div
              key={zone}
              className={`grid content-start gap-2 rounded-lg p-2.5 ${down ? "bg-deny-soft" : "bg-code"}`}
            >
              <div className="text-center font-mono text-xs font-semibold text-mute">
                eu-west-1{zone} {down && "· down"}
              </div>
              <div
                className={`min-h-[58px] rounded-lg border-[1.5px] p-2 text-center text-[14px] ${
                  !instance
                    ? "border-dashed border-line text-mute"
                    : down || crashed
                      ? "border-deny bg-deny-soft text-deny line-through"
                      : nowPrimary || (instance === "primary" && !promoted)
                        ? "border-accent bg-accent-soft"
                        : "border-line bg-panel"
                }`}
              >
                {instance ? (
                  <b className="font-display">
                    {nowPrimary
                      ? "new primary"
                      : instance === "primary"
                        ? "primary"
                        : "replica"}
                  </b>
                ) : (
                  "no instance"
                )}
              </div>
              <div
                className="flex justify-center gap-1.5"
                title="Two copies of the data in this zone"
              >
                {[0, 1].map((copy) => (
                  <i
                    key={copy}
                    className={`h-3.5 w-8 rounded-sm ${down ? "bg-deny opacity-40" : "bg-allow"}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-mute">
        Top box in each zone: an instance, if you placed one there. Bars
        underneath: the two copies of your data that the cluster volume keeps in
        that zone, whatever you do.
      </p>
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        {outcome ? (
          <>
            <b
              data-testid="failure-writes"
              className={`font-display text-[24px] font-extrabold ${WRITES[outcome.writes].tone}`}
            >
              {WRITES[outcome.writes].text}
            </b>
            <Chip tone="allow">no data lost</Chip>
          </>
        ) : (
          <b
            data-testid="failure-writes"
            className="font-display text-[24px] font-extrabold text-allow"
          >
            All healthy
          </b>
        )}
      </div>
      <p className="text-[15.5px]">
        {outcome?.detail ??
          "Choose how many replicas the cluster has, then break something. Notice which part decides the downtime and which part never changes."}
      </p>
    </>
  );
}
