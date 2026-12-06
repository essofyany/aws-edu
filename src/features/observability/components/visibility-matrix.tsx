"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import {
  SERVICES,
  type Service,
  SIGNALS,
  type Visibility,
} from "../lib/signals";
import { VISIBILITY } from "./hero-signal";

const ORDER: readonly Visibility[] = ["default", "switch", "build", "never"];
type Filter = Service | "all";

export function VisibilityMatrix() {
  const [service, setService] = useState<Filter>("all");
  const shown = SIGNALS.filter(
    (s) => service === "all" || s.service === service,
  );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {(["all", ...Object.keys(SERVICES)] as Filter[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === service}
            onClick={() => setService(id)}
            className={`choice rounded-full px-3.5 py-1.5 text-[15px] ${id === service ? "font-semibold" : ""}`}
          >
            {id === "all" ? "Everything" : SERVICES[id]}
          </button>
        ))}
      </div>
      <div
        className="flex flex-wrap gap-2"
        data-testid="matrix-counts"
        aria-live="polite"
      >
        {ORDER.map((v) => (
          <Chip key={v} tone={VISIBILITY[v].tone}>
            {shown.filter((s) => s.visibility === v).length}{" "}
            {VISIBILITY[v].label}
          </Chip>
        ))}
      </div>
      <ul className="grid gap-1.5">
        {ORDER.flatMap((v) => shown.filter((s) => s.visibility === v)).map(
          (signal) => (
            <li
              key={signal.id}
              data-visibility={signal.visibility}
              className={`grid gap-x-3 gap-y-0.5 rounded-lg border border-l-[5px] border-line bg-bg px-3 py-2 text-[15px] sm:grid-cols-[150px_minmax(0,1fr)] ${
                signal.visibility === "default"
                  ? "border-l-allow"
                  : signal.visibility === "never"
                    ? "border-l-deny"
                    : "border-l-accent"
              }`}
            >
              <span>
                <Chip tone={VISIBILITY[signal.visibility].tone}>
                  {VISIBILITY[signal.visibility].label}
                </Chip>
              </span>
              <span>
                <b>{signal.text}.</b>{" "}
                <span className="text-mute">{signal.how}</span>
              </span>
            </li>
          ),
        )}
      </ul>
    </>
  );
}
