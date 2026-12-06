"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { type AlarmState, alarmTimeline, type MissingData } from "../lib/alarm";

type Point = boolean | null;

const START: readonly Point[] = [
  false,
  false,
  true,
  false,
  false,
  true,
  true,
  true,
  false,
  false,
  null,
  null,
];
const next = (p: Point): Point =>
  p === false ? true : p === true ? null : false;
const SHOWN = { ok: "3", breach: "27", missing: "–" } as const;

const WINDOWS = [
  { label: "1 out of 1", datapoints: 1, periods: 1 },
  { label: "2 out of 3", datapoints: 2, periods: 3 },
  { label: "3 out of 3", datapoints: 3, periods: 3 },
  { label: "3 out of 5", datapoints: 3, periods: 5 },
] as const;

const MISSING: Record<MissingData, string> = {
  missing: "as missing",
  notBreaching: "as fine",
  breaching: "as a breach",
  ignore: "by keeping the current state",
};

const STATE_STYLE: Record<AlarmState, string> = {
  OK: "bg-allow",
  ALARM: "bg-deny",
  INSUFFICIENT_DATA: "bg-line",
};

const SELECT = "rounded border border-line bg-bg px-2 py-1";

export function AlarmSim() {
  const [points, setPoints] = useState<readonly Point[]>(START);
  const [rule, setRule] = useState(0);
  const [missing, setMissing] = useState<MissingData>("missing");

  const states = alarmTimeline(points, { ...WINDOWS[rule], missing });
  const fired = states.filter(
    (s, i) => s === "ALARM" && states[i - 1] !== "ALARM",
  ).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <span>
          Alarm when <b>5xx errors per minute &gt; 10</b> for
        </span>
        <select
          id="alarm-window"
          aria-label="Datapoints to alarm"
          className={SELECT}
          value={rule}
          onChange={(e) => setRule(Number(e.target.value))}
        >
          {WINDOWS.map((w, i) => (
            <option key={w.label} value={i}>
              {w.label} minutes
            </option>
          ))}
        </select>
        <label htmlFor="alarm-missing" className="flex items-center gap-2">
          Treat missing data
          <select
            id="alarm-missing"
            className={SELECT}
            value={missing}
            onChange={(e) => setMissing(e.target.value as MissingData)}
          >
            {(Object.keys(MISSING) as MissingData[]).map((m) => (
              <option key={m} value={m}>
                {MISSING[m]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[520px] grid-cols-12 gap-1.5">
          {points.map((point, i) => {
            const kind = point === null ? "missing" : point ? "breach" : "ok";
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: datapoints are positional in time
              <div key={i} className="grid gap-1 text-center">
                <span className="font-mono text-[11px] text-mute">
                  10:{String(i).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label={`Minute ${i + 1}: ${kind}. Click to change.`}
                  onClick={() =>
                    setPoints(points.map((p, j) => (j === i ? next(p) : p)))
                  }
                  className={`cursor-pointer rounded-md border-[1.5px] py-2 font-mono text-[13px] font-semibold ${
                    kind === "breach"
                      ? "border-deny bg-deny-soft text-deny"
                      : kind === "ok"
                        ? "border-line bg-bg"
                        : "border-dashed border-line bg-code text-mute"
                  }`}
                >
                  {SHOWN[kind]}
                </button>
                <i
                  data-state={states[i]}
                  className={`h-2.5 rounded-full ${STATE_STYLE[states[i]]}`}
                />
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-sm text-mute">
        Top row: the metric each minute (click to cycle between fine, breaching
        and missing). Bar underneath: the alarm&apos;s state. Green is OK, red
        is ALARM, grey is INSUFFICIENT_DATA.
      </p>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="alarm-fired">
          The alarm fired {fired} time{fired === 1 ? "" : "s"}.
        </b>{" "}
        <span className="text-mute">
          Each time is a notification on somebody&apos;s phone. Too sensitive
          and people learn to ignore it. Too patient and users notice first.
        </span>
      </p>
      <Note>
        Missing data is a decision, not a detail. A metric that counts errors
        goes quiet when there are none, so treat missing as fine. A heartbeat
        going quiet is the problem itself, so treat missing as a breach.
      </Note>
    </>
  );
}
