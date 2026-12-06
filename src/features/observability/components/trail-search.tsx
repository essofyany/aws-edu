"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { type TrailEvent, visibleEvents } from "../lib/trail";

const EVENTS: readonly TrailEvent[] = [
  {
    time: "09:41",
    who: "amina",
    action: "RegisterTaskDefinition",
    resource: "acme-api:42",
    kind: "management",
  },
  {
    time: "09:42",
    who: "amina",
    action: "UpdateService",
    resource: "service acme-api",
    kind: "management",
  },
  {
    time: "09:58",
    who: "acme-api-task",
    action: "GetSecretValue",
    resource: "acme/prod/db",
    kind: "management",
  },
  {
    time: "10:03",
    who: "youssef",
    action: "PutBucketPolicy",
    resource: "bucket acme-reports",
    kind: "management",
  },
  {
    time: "10:04",
    who: "anonymous",
    action: "GetObject",
    resource: "acme-reports/2026/q1/report.pdf",
    kind: "data",
  },
  {
    time: "10:05",
    who: "anonymous",
    action: "GetObject",
    resource: "acme-reports/2026/q2/report.pdf",
    kind: "data",
  },
  {
    time: "10:20",
    who: "sara",
    action: "DeleteBucketPolicy",
    resource: "bucket acme-reports",
    kind: "management",
  },
  {
    time: "10:31",
    who: "acme-api-task",
    action: "PutObject",
    resource: "acme-uploads/img-88.png",
    kind: "data",
  },
];

const PEOPLE = [...new Set(EVENTS.map((e) => e.who))];
const TH =
  "border-b border-line px-2 py-1.5 text-left font-mono text-xs font-semibold text-mute uppercase";
const TD = "border-b border-line px-2 py-1.5 align-top";

export function TrailSearch() {
  const [dataEvents, setDataEvents] = useState(false);
  const [who, setWho] = useState("");
  const events = visibleEvents(EVENTS, { dataEvents, who: who || undefined });
  const hidden = EVENTS.filter((e) => e.kind === "data").length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            id="trail-data"
            className="size-[18px]"
            checked={dataEvents}
            onChange={() => setDataEvents(!dataEvents)}
          />
          Data events were turned on for S3
        </label>
        <label htmlFor="trail-who" className="flex items-center gap-2">
          Done by
          <select
            id="trail-who"
            className="rounded border border-line bg-bg px-2 py-1"
            value={who}
            onChange={(e) => setWho(e.target.value)}
          >
            <option value="">anyone</option>
            {PEOPLE.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto">
        <table
          className="w-full min-w-[560px] border-collapse text-[14.5px]"
          data-testid="trail-table"
        >
          <thead>
            <tr>
              <th className={TH}>Time</th>
              <th className={TH}>Who</th>
              <th className={TH}>Did what</th>
              <th className={TH}>To what</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr
                key={`${e.time}-${e.action}`}
                className={e.kind === "data" ? "bg-accent-soft" : ""}
              >
                <td className={`${TD} font-mono`}>{e.time}</td>
                <td className={TD}>{e.who}</td>
                <td className={`${TD} font-mono text-[13.5px]`}>
                  {e.action} {e.kind === "data" && <Chip>data event</Chip>}
                </td>
                <td className={`${TD} font-mono text-[13.5px]`}>
                  {e.resource}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="trail-count">{events.length} events found.</b>{" "}
        <span className="text-mute">
          {dataEvents
            ? "Now the two anonymous downloads between 10:03 and 10:20 are on record, with their source addresses."
            : `The bucket was public for 17 minutes. Whether anyone downloaded anything is not in this list: ${hidden} object-level events were never recorded.`}
        </span>
      </p>
      <Note>
        Management events, the ones that create, change or delete resources, are
        recorded for free and searchable for 90 days. Data events are off until
        you ask for them, because there can be millions.
      </Note>
    </>
  );
}
