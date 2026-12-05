"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import {
  desiredCapacity,
  type ScalingPolicy,
  utilization,
} from "../lib/capacity";

const POLICY: ScalingPolicy = { perInstance: 100, target: 0.7, min: 2, max: 8 };
const FIXED = 2;

export function ScalingSim() {
  const [load, setLoad] = useState(150);
  const [auto, setAuto] = useState(false);

  const count = auto ? desiredCapacity(load, POLICY) : FIXED;
  const used = utilization(load, count, POLICY.perInstance);
  const overloaded = used > 1;
  const cpu = Math.min(100, Math.round(used * 100));

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <label
          htmlFor="scaling-load"
          className="flex flex-1 flex-wrap items-center gap-3 text-[15px]"
        >
          <span>
            Traffic: <b data-testid="scaling-load">{load}</b> requests per
            second
          </span>
          <input
            id="scaling-load"
            type="range"
            min={0}
            max={900}
            step={10}
            value={load}
            aria-label="Requests per second"
            className="min-w-[160px] flex-1"
            onChange={(e) => setLoad(Number(e.target.value))}
          />
        </label>
        <label className="flex items-center gap-2 text-[15px] font-semibold">
          <input
            type="checkbox"
            id="scaling-auto"
            className="size-[18px]"
            checked={auto}
            onChange={() => setAuto(!auto)}
          />
          Auto Scaling
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {(["a", "b"] as const).map((az, zone) => (
          <div
            key={az}
            className="grid content-start gap-2 rounded-lg bg-code p-2.5"
          >
            <div className="text-center font-mono text-xs font-semibold text-mute">
              eu-west-1{az}
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-2">
              {Array.from({ length: count }, (_, i) => i)
                .filter((i) => i % 2 === zone)
                .map((i) => (
                  <div
                    key={i}
                    className={`rounded-lg border-[1.5px] bg-panel p-2 text-center text-[13px] ${
                      overloaded ? "border-deny" : "border-line"
                    }`}
                  >
                    <b className="block font-display text-sm">server {i + 1}</b>
                    <div className="my-1 h-1.5 overflow-hidden rounded-full bg-code">
                      <i
                        className={`block h-full ${overloaded ? "bg-deny" : "bg-accent"}`}
                        style={{ width: `${cpu}%` }}
                      />
                    </div>
                    <span className="font-mono text-mute">{cpu}% busy</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <b
          data-testid="scaling-status"
          className={`font-display text-[24px] font-extrabold ${overloaded ? "text-deny" : "text-allow"}`}
        >
          {overloaded ? "Overloaded: requests are failing" : "Healthy"}
        </b>
        <Chip>
          <span data-testid="scaling-count">{count}</span> servers
        </Chip>
        <Chip>cost: {count} server-hours per hour</Chip>
      </div>
      <Note>
        {auto
          ? `The group aims to keep each server about ${POLICY.target * 100}% busy. It never drops below ${POLICY.min} (one per zone) and never exceeds ${POLICY.max}, so a traffic spike cannot run up an unlimited bill.`
          : "With a fixed pair of servers you pay the same at 3 a.m. as at noon, and you fall over when traffic passes what two servers can take. Turn on Auto Scaling and move the slider again."}
      </Note>
    </>
  );
}
