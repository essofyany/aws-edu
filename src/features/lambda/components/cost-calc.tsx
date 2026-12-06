"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import {
  cheaperOption,
  FARGATE_SMALL_MONTHLY,
  lambdaMonthly,
} from "../lib/cost";

const VOLUMES = [
  10_000, 100_000, 1_000_000, 5_000_000, 20_000_000, 100_000_000,
] as const;
const SELECT = "rounded border border-line bg-bg px-2 py-1";
const money = (n: number) =>
  `$${n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US")}`;
const count = (n: number) =>
  n >= 1_000_000
    ? `${n / 1_000_000} million`
    : `${(n / 1000).toLocaleString("en-US")} thousand`;

export function CostCalc() {
  const [memoryMb, setMemoryMb] = useState(512);
  const [ms, setMs] = useState(200);
  const [invocations, setInvocations] = useState<number>(1_000_000);
  const [freeTier, setFreeTier] = useState(false);

  const lambda = lambdaMonthly({ memoryMb, ms, invocations, freeTier });
  const winner = cheaperOption(lambda, FARGATE_SMALL_MONTHLY);
  const max = Math.max(lambda, FARGATE_SMALL_MONTHLY);

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="cost-volume"
          className="flex flex-wrap items-center gap-2"
        >
          Requests a month
          <select
            id="cost-volume"
            className={SELECT}
            value={invocations}
            onChange={(e) => setInvocations(Number(e.target.value))}
          >
            {VOLUMES.map((v) => (
              <option key={v} value={v}>
                {count(v)}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="cost-ms" className="flex flex-wrap items-center gap-2">
          Each runs for
          <select
            id="cost-ms"
            className={SELECT}
            value={ms}
            onChange={(e) => setMs(Number(e.target.value))}
          >
            {[50, 200, 1000, 5000].map((v) => (
              <option key={v} value={v}>
                {v < 1000 ? `${v} ms` : `${v / 1000} s`}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="cost-memory"
          className="flex flex-wrap items-center gap-2"
        >
          Memory
          <select
            id="cost-memory"
            className={SELECT}
            value={memoryMb}
            onChange={(e) => setMemoryMb(Number(e.target.value))}
          >
            {[128, 512, 1024, 2048].map((v) => (
              <option key={v} value={v}>
                {v} MB
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            id="cost-free"
            className="size-[18px]"
            checked={freeTier}
            onChange={() => setFreeTier(!freeTier)}
          />
          Subtract the monthly free allowance
        </label>
      </div>
      <div className="grid gap-2">
        {[
          {
            name: "Lambda",
            note: "pay per request",
            cost: lambda,
            id: "lambda",
          },
          {
            name: "One small container",
            note: "always on",
            cost: FARGATE_SMALL_MONTHLY,
            id: "container",
          },
        ].map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)_76px] items-center gap-3 text-[14.5px]"
          >
            <span>
              <b>{row.name}</b>
              <span className="block text-[12.5px] text-mute">{row.note}</span>
            </span>
            <div className="h-6 overflow-hidden rounded border border-line bg-code">
              <i
                className={`block h-full rounded-sm ${row.id === winner ? "bg-allow" : "bg-accent"}`}
                style={{ width: `${Math.max(1, (row.cost / max) * 100)}%` }}
              />
            </div>
            <b className="text-right font-mono" data-testid={`cost-${row.id}`}>
              {money(row.cost)}
            </b>
          </div>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <Chip tone="allow">
          <span data-testid="cost-winner">
            {winner === "lambda"
              ? "Lambda is cheaper"
              : "the container is cheaper"}
          </span>
        </Chip>{" "}
        <span className="text-mute">
          {winner === "lambda"
            ? "Most of the month this code is not running, and Lambda charges nothing for that time."
            : "At this volume the function is rarely idle, so paying per request costs more than paying for a machine."}{" "}
          Lambda prices are US East list prices for x86. The container figure is
          a rough one for a 0.25 vCPU Fargate task, and it ignores the load
          balancer in front of it.
        </span>
      </p>
    </>
  );
}
