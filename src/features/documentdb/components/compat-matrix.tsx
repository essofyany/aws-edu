"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import {
  AREAS,
  type Area,
  type Engine,
  FEATURES,
  type Status,
  statusOn,
} from "../lib/compat";
import { STATUS } from "./hero-compat";

const ORDER: readonly Status[] = ["no", "change", "works"];
type Filter = Area | "all";

export function CompatMatrix() {
  const [engine, setEngine] = useState<Engine>("5.0");
  const [area, setArea] = useState<Filter>("all");
  const shown = FEATURES.filter((f) => area === "all" || f.area === area);
  const count = (status: Status) =>
    shown.filter((f) => statusOn(f, engine) === status).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[15px]">
          <legend className="sr-only">Target engine version</legend>
          <span className="font-semibold">Target engine:</span>
          {(["5.0", "8.0"] as const).map((e) => (
            <label key={e} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="matrix-engine"
                id={`matrix-engine-${e === "5.0" ? "5" : "8"}`}
                checked={engine === e}
                onChange={() => setEngine(e)}
              />
              DocumentDB {e}
              {e === "8.0" && " (8.0.2 or later)"}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["all", ...Object.keys(AREAS)] as Filter[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === area}
            onClick={() => setArea(id)}
            className={`choice rounded-full px-3.5 py-1.5 text-[15px] ${id === area ? "font-semibold" : ""}`}
          >
            {id === "all" ? "Everything" : AREAS[id]}
          </button>
        ))}
      </div>
      <div
        className="flex flex-wrap gap-2"
        data-testid="compat-counts"
        aria-live="polite"
      >
        {(["works", "change", "no"] as const).map((s) => (
          <Chip key={s} tone={STATUS[s].tone}>
            {count(s)} {STATUS[s].label}
          </Chip>
        ))}
      </div>
      <ul className="grid gap-1.5">
        {ORDER.flatMap((s) =>
          shown.filter((f) => statusOn(f, engine) === s),
        ).map((feature) => {
          const status = statusOn(feature, engine);
          return (
            <li
              key={feature.id}
              data-feature={feature.id}
              data-status={status}
              className={`grid gap-x-3 gap-y-0.5 rounded-lg border border-l-[5px] border-line bg-bg px-3 py-2 text-[15px] sm:grid-cols-[130px_minmax(0,1fr)] ${
                status === "works"
                  ? "border-l-allow"
                  : status === "no"
                    ? "border-l-deny"
                    : "border-l-accent"
              }`}
            >
              <span>
                <Chip tone={STATUS[status].tone}>{STATUS[status].label}</Chip>
              </span>
              <span>
                <b>{feature.text}.</b>{" "}
                <span className="text-mute">{feature.how}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
