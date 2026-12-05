"use client";

import { useState } from "react";
import {
  CLASS_IDS,
  CLASSES,
  type Needs,
  recommendClass,
} from "../lib/storage-class";

const ACCESS: Record<Needs["access"], string> = {
  daily: "Every day",
  monthly: "About once a month",
  rarely: "A few times a year, or never",
  unknown: "I cannot predict it",
};

const RETRIEVAL: Record<Needs["retrieval"], string> = {
  instant: "At once",
  minutes: "Minutes to a few hours is fine",
  hours: "Half a day is fine",
};

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";
const FIELD = "grid gap-1 text-[15px]";

export function ClassPicker() {
  const [needs, setNeeds] = useState<Needs>({
    access: "monthly",
    retrieval: "instant",
    reproducible: false,
  });
  const pick = recommendClass(needs);
  const chosen = CLASSES[pick];

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="grid content-start gap-3">
        <label htmlFor="class-access" className={FIELD}>
          How often is the data read?
          <select
            id="class-access"
            className={SELECT}
            value={needs.access}
            onChange={(e) =>
              setNeeds({ ...needs, access: e.target.value as Needs["access"] })
            }
          >
            {(Object.keys(ACCESS) as Needs["access"][]).map((a) => (
              <option key={a} value={a}>
                {ACCESS[a]}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="class-retrieval"
          className={`${FIELD} ${needs.access === "rarely" ? "" : "opacity-45"}`}
        >
          When you do need it, how fast?
          <select
            id="class-retrieval"
            className={SELECT}
            disabled={needs.access !== "rarely"}
            value={needs.retrieval}
            onChange={(e) =>
              setNeeds({
                ...needs,
                retrieval: e.target.value as Needs["retrieval"],
              })
            }
          >
            {(Object.keys(RETRIEVAL) as Needs["retrieval"][]).map((r) => (
              <option key={r} value={r}>
                {RETRIEVAL[r]}
              </option>
            ))}
          </select>
        </label>
        <label
          className={`flex items-center gap-2 text-[15px] ${needs.access === "monthly" ? "" : "opacity-45"}`}
        >
          <input
            type="checkbox"
            id="class-reproducible"
            className="size-[18px]"
            disabled={needs.access !== "monthly"}
            checked={needs.reproducible}
            onChange={() =>
              setNeeds({ ...needs, reproducible: !needs.reproducible })
            }
          />
          I could recreate it if it were lost
        </label>
        <div
          className="rounded-lg border-[1.5px] border-accent bg-accent-soft p-3"
          aria-live="polite"
        >
          <div className="font-mono text-xs font-semibold text-mute uppercase">
            Use
          </div>
          <b data-testid="class-pick" className="font-display text-[22px]">
            {chosen.name}
          </b>
          <p className="mt-1 text-[15px]">{chosen.goodFor}</p>
          <p className="mt-1.5 text-sm text-mute">
            Comes back in: {chosen.retrieval.toLowerCase()}.{" "}
            {chosen.minDays > 0
              ? `Billed for at least ${chosen.minDays} days.`
              : "No minimum storage time."}
          </p>
        </div>
      </div>
      <div className="grid content-start gap-1.5">
        <div className="font-mono text-[12.5px] font-semibold text-mute uppercase">
          Storage price per GB, S3 Standard = 100
        </div>
        {CLASS_IDS.map((id) => (
          <div
            key={id}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_32px] items-center gap-2.5 text-[14px]"
          >
            <span className={id === pick ? "font-semibold" : "text-mute"}>
              {CLASSES[id].name.replace("S3 ", "")}
            </span>
            <div className="h-4 overflow-hidden rounded bg-code">
              <i
                className={`block h-full ${id === pick ? "bg-accent" : "bg-line"}`}
                style={{ width: `${CLASSES[id].relPrice}%` }}
              />
            </div>
            <span className="text-right font-mono text-[13px] tabular-nums">
              {CLASSES[id].relPrice}
            </span>
          </div>
        ))}
        <p className="mt-1 text-sm text-mute">
          Rough ratios from US list prices, for comparison only. Colder classes
          are cheaper to keep and dearer to read: they add a fee per GB
          retrieved.
        </p>
      </div>
    </div>
  );
}
