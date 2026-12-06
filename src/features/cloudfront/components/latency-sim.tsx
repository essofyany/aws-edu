"use client";

import { useState } from "react";
import { responseMs } from "../lib/release";

/** Illustrative round-trip times to an origin in Ireland. */
const CITIES: readonly [string, number][] = [
  ["Paris", 25],
  ["Casablanca", 60],
  ["New York", 90],
  ["Singapore", 180],
  ["São Paulo", 190],
  ["Sydney", 280],
];

const ROWS = [
  {
    mode: "direct",
    name: "No CloudFront",
    note: "straight to Ireland",
    tone: "bg-deny",
  },
  {
    mode: "edge-miss",
    name: "CloudFront, not cached",
    note: "edge fetches from Ireland",
    tone: "bg-accent",
  },
  {
    mode: "edge-hit",
    name: "CloudFront, cached",
    note: "answered in the city",
    tone: "bg-allow",
  },
] as const;

export function LatencySim() {
  const [city, setCity] = useState(1);
  const viewerToOriginMs = CITIES[city][1];
  const times = ROWS.map((row) =>
    responseMs({ viewerToOriginMs, mode: row.mode }),
  );
  const max = Math.max(
    ...CITIES.map(([, ms]) =>
      responseMs({ viewerToOriginMs: ms, mode: "direct" }),
    ),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15px]">
        <label htmlFor="latency-city">The visitor is in</label>
        <select
          id="latency-city"
          className="rounded border border-line bg-bg px-2 py-1"
          value={city}
          onChange={(e) => setCity(Number(e.target.value))}
        >
          {CITIES.map(([name], i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <span className="text-mute">and your origin is in Ireland.</span>
      </div>
      <div className="grid gap-2">
        {ROWS.map((row, i) => (
          <div
            key={row.mode}
            className="grid grid-cols-[minmax(0,170px)_minmax(0,1fr)_64px] items-center gap-3 text-[14.5px]"
          >
            <span>
              <b>{row.name}</b>
              <span className="block text-[12.5px] text-mute">{row.note}</span>
            </span>
            <div className="h-6 overflow-hidden rounded border border-line bg-code">
              <i
                className={`block h-full rounded-sm ${row.tone}`}
                style={{ width: `${(times[i] / max) * 100}%` }}
              />
            </div>
            <b
              className="text-right font-mono"
              data-testid={`latency-${row.mode}`}
            >
              {times[i]} ms
            </b>
          </div>
        ))}
      </div>
      <p className="text-sm text-mute">
        Time until the first byte arrives, for a new visitor. Illustrative: a
        new secure connection costs about three trips there and back, and the
        trip to a nearby edge is short for everyone.
      </p>
    </>
  );
}
