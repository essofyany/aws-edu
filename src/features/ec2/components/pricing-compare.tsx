"use client";

import { useState } from "react";
import {
  BREAK_EVEN_HOURS,
  cheapestSteady,
  type PricingModel,
  relativeCost,
} from "../lib/capacity";

const MODELS: Record<PricingModel, { name: string; note: string }> = {
  onDemand: { name: "On-Demand", note: "pay only while it runs" },
  savingsPlan: { name: "Savings Plan", note: "paid around the clock" },
  spot: { name: "Spot", note: "can be taken back" },
};

export function PricingCompare() {
  const [hours, setHours] = useState(8);
  const cost = relativeCost(hours);
  const best = cheapestSteady(hours);

  return (
    <>
      <label
        htmlFor="pricing-hours"
        className="flex flex-wrap items-center gap-3 text-[15px]"
      >
        <span>
          The server runs <b data-testid="pricing-hours">{hours}</b> hours a day
        </span>
        <input
          id="pricing-hours"
          type="range"
          min={1}
          max={24}
          value={hours}
          aria-label="Hours per day"
          className="min-w-[160px] flex-1"
          onChange={(e) => setHours(Number(e.target.value))}
        />
      </label>
      <div className="grid gap-2">
        {(Object.keys(MODELS) as PricingModel[]).map((m) => (
          <div
            key={m}
            className="grid grid-cols-[112px_minmax(0,1fr)_44px] items-center gap-3 text-[15px]"
          >
            <span>
              <b>{MODELS[m].name}</b>
              <small className="block text-[12.5px] text-mute">
                {MODELS[m].note}
              </small>
            </span>
            <div className="h-6 overflow-hidden rounded bg-code">
              <i
                className={`block h-full motion-safe:transition-all motion-safe:duration-200 ${
                  m === best
                    ? "bg-accent"
                    : m === "spot"
                      ? "bg-allow"
                      : "bg-line"
                }`}
                style={{ width: `${cost[m]}%` }}
              />
            </div>
            <b data-testid={`cost-${m}`} className="text-right tabular-nums">
              {cost[m]}
            </b>
          </div>
        ))}
      </div>
      <p className="text-[15px]" aria-live="polite">
        <b data-testid="pricing-best">
          {best === "onDemand"
            ? "On-Demand is cheaper here."
            : "A Savings Plan is cheaper here."}
        </b>{" "}
        <span className="text-mute">
          A commitment costs the same whether the server runs or not, so it only
          wins above about {BREAK_EVEN_HOURS.toFixed(0)} hours a day. Costs are
          relative: 100 is one On-Demand server running all day. The discounts
          (40% and 70%) are illustrative. Real ones vary by type, region and
          term.
        </span>
      </p>
    </>
  );
}
