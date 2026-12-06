"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { DOCKERFILES, rebuiltSteps } from "../lib/image";

type Order = keyof typeof DOCKERFILES;
type Changed = "source" | "manifest" | "nothing";

const CHANGES: Record<Changed, string> = {
  source: "one source file",
  manifest: "package.json (a new dependency)",
  nothing: "nothing",
};

export function LayerCache() {
  const [order, setOrder] = useState<Order>("naive");
  const [changed, setChanged] = useState<Changed>("source");
  const steps = DOCKERFILES[order];
  const rebuilt = rebuiltSteps(steps, changed);
  const total = steps.reduce(
    (sum, step, i) => sum + (rebuilt[i] ? step.seconds : 0),
    0,
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <legend className="sr-only">Dockerfile order</legend>
          <span className="font-semibold">Dockerfile:</span>
          {(["naive", "ordered"] as const).map((value) => (
            <label key={value} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="cache-order"
                id={`cache-order-${value}`}
                checked={order === value}
                onChange={() => setOrder(value)}
              />
              {value === "naive"
                ? "copy everything first"
                : "copy the manifests first"}
            </label>
          ))}
        </fieldset>
        <label
          htmlFor="cache-changed"
          className="flex flex-wrap items-center gap-2"
        >
          Since the last build I changed
          <select
            id="cache-changed"
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={changed}
            onChange={(e) => setChanged(e.target.value as Changed)}
          >
            {Object.entries(CHANGES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ol className="grid gap-1.5">
        {steps.map((step, i) => (
          <li
            key={step.line}
            data-rebuilt={rebuilt[i]}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-l-[5px] px-3 py-1.5 ${
              rebuilt[i]
                ? "border-deny bg-deny-soft"
                : "border-allow bg-allow-soft"
            }`}
          >
            <code className="border-0 bg-transparent p-0 text-[13px] [overflow-wrap:anywhere]">
              {step.line}
            </code>
            <Chip tone={rebuilt[i] ? "deny" : "allow"}>
              {rebuilt[i] ? `runs again · ${step.seconds} s` : "cached"}
            </Chip>
          </li>
        ))}
      </ol>
      <p className="text-[15.5px]" aria-live="polite">
        <b>
          This build takes about{" "}
          <span data-testid="cache-total">{total} s</span>.
        </b>{" "}
        <span className="text-mute">
          Docker reuses a layer only while nothing above it has changed. The
          first instruction that sees a changed file runs again, and so does
          everything after it. Times are illustrative.
        </span>
      </p>
    </>
  );
}
