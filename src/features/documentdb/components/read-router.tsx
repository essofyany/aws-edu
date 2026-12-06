"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { type ReadPreference, routeOperation } from "../lib/cluster";

const PREFERENCES: Record<ReadPreference, string> = {
  primary: "primary (the default)",
  secondaryPreferred: "secondaryPreferred",
  secondary: "secondary",
};

const SELECT = "rounded border border-line bg-bg px-2 py-1";

export function ReadRouter() {
  const [operation, setOperation] = useState<"read" | "write">("read");
  const [preference, setPreference] = useState<ReadPreference>("primary");
  const [replicas, setReplicas] = useState(2);
  const target = routeOperation(operation, preference, replicas);

  const tile = (active: boolean) =>
    `rounded-lg border-[1.5px] p-2.5 text-center text-[14.5px] ${
      active
        ? "border-accent bg-accent-soft font-semibold"
        : "border-line bg-bg text-mute"
    }`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="route-operation" className="flex items-center gap-2">
          The app sends a
          <select
            id="route-operation"
            className={SELECT}
            value={operation}
            onChange={(e) => setOperation(e.target.value as "read" | "write")}
          >
            <option value="read">read</option>
            <option value="write">write</option>
          </select>
        </label>
        <label htmlFor="route-preference" className="flex items-center gap-2">
          readPreference
          <select
            id="route-preference"
            className={SELECT}
            value={preference}
            onChange={(e) => setPreference(e.target.value as ReadPreference)}
          >
            {(Object.keys(PREFERENCES) as ReadPreference[]).map((p) => (
              <option key={p} value={p}>
                {PREFERENCES[p]}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="route-replicas" className="flex items-center gap-2">
          Replicas
          <select
            id="route-replicas"
            className={SELECT}
            value={replicas}
            onChange={(e) => setReplicas(Number(e.target.value))}
          >
            {[0, 1, 2].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <div className={tile(target === "primary")}>primary</div>
        {[1, 2].map((n) => (
          <div
            key={n}
            className={
              n <= replicas
                ? tile(target === "replicas")
                : `${tile(false)} border-dashed opacity-50`
            }
          >
            {n <= replicas ? `replica ${n}` : "no replica"}
          </div>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="route-target">
          {target === "primary"
            ? "Goes to the primary."
            : target === "replicas"
              ? `Goes to ${replicas === 1 ? "the replica" : "one of the replicas"}.`
              : "Fails: there is no replica to read from."}
        </b>{" "}
        <span className="text-mute">
          {operation === "write"
            ? "Writes only ever go to the primary, whatever the read preference says."
            : target === "replicas"
              ? "The primary is left free for writes. The answer may be a few milliseconds behind the latest write."
              : target === "primary"
                ? "Always up to date, but every read competes with writes on one instance."
                : "secondary insists on a replica. secondaryPreferred would have fallen back to the primary."}
        </span>
      </p>
      <Note>
        Replicas read the same volume as the primary, so they are usually only
        milliseconds behind. Still, a read that must see the write you just made
        should go to the primary.
      </Note>
    </>
  );
}
