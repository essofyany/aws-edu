"use client";

import { useState } from "react";
import { everyoneUpdated } from "../lib/dns";

const TTLS = [
  { label: "60 seconds", minutes: 1 },
  { label: "5 minutes", minutes: 5 },
  { label: "1 hour", minutes: 60 },
  { label: "1 day", minutes: 1440 },
] as const;

function duration(minutes: number): string {
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} h${rest ? ` ${rest} min` : ""}`;
}

export function TtlSim() {
  const [ttl, setTtl] = useState(2);
  const [elapsed, setElapsed] = useState(20);
  const ttlMinutes = TTLS[ttl].minutes;
  const done = everyoneUpdated(ttlMinutes * 60, elapsed * 60);
  // Share of resolvers whose cached copy has expired, if lookups are spread evenly.
  const share = Math.min(100, Math.round((elapsed / ttlMinutes) * 100));

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label htmlFor="ttl-value" className="flex items-center gap-2">
          The record&apos;s TTL was
          <select
            id="ttl-value"
            className="rounded border border-line bg-bg px-2 py-1"
            value={ttl}
            onChange={(e) => setTtl(Number(e.target.value))}
          >
            {TTLS.map((t, i) => (
              <option key={t.label} value={i}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="ttl-elapsed"
          className="flex flex-wrap items-center gap-3"
        >
          <span>
            You changed it <b data-testid="ttl-elapsed">{elapsed}</b> min ago
          </span>
          <input
            id="ttl-elapsed"
            type="range"
            min={0}
            max={90}
            value={elapsed}
            aria-label="Minutes since the change"
            className="min-w-[120px] flex-1"
            onChange={(e) => setElapsed(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="h-6 overflow-hidden rounded border border-line bg-deny-soft">
        <i className="block h-full bg-allow" style={{ width: `${share}%` }} />
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="ttl-status"
          className={done ? "text-allow" : "text-deny"}
        >
          {done
            ? "Everyone gets the new address."
            : "Some users still reach the old address."}
        </b>{" "}
        <span className="text-mute">
          {done
            ? "Every resolver's copy of the old answer has expired."
            : `Resolvers that asked just before the change may keep the old answer for up to ${duration(ttlMinutes - elapsed)} more.`}
        </span>
      </p>
    </>
  );
}
