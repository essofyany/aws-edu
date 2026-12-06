"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import {
  ALL_SAFEGUARDS,
  HAZARDS,
  type HazardId,
  type Safeguard,
  uncovered,
} from "../lib/safeguards";

const SAFEGUARD: Record<Safeguard, { name: string; text: string }> = {
  outbox: {
    name: "Save the job with the submission",
    text: "One DocumentDB transaction writes both. The job is sent to the queue afterwards, from that record.",
  },
  dlq: {
    name: "Dead-letter queues, five attempts",
    text: "A message that fails five times is moved aside, where it waits up to 14 days for a person.",
  },
  idempotency: {
    name: "A filing ledger keyed by submission ID",
    text: "The e-filing service records each submission ID before sending. A repeat is skipped, and an attempt with no answer is never sent again on a guess.",
  },
  alarms: {
    name: "Alarms on waiting and on dead letters",
    text: "Someone is paged when a filing has waited too long or has been set aside.",
  },
  sweeper: {
    name: "A reconciliation task every hour",
    text: "A scheduled ECS task compares every submission with what the court confirmed, and re-sends or flags any that do not match.",
  },
};

const HAZARD: Record<HazardId, string> = {
  "save-send-gap":
    "The API crashes after saving a submission and before sending its job.",
  "poison-forever":
    "A filing the court will never accept is retried without end.",
  "double-filing":
    "A task crashes just after the court accepted, and the retry files the case a second time.",
  unnoticed: "A filing has been set aside and nobody knows.",
  "outlasts-retention":
    "The court is unreachable for longer than a queue keeps messages.",
  "silent-loss":
    "A bug or a mistaken command drops a message without any error.",
};

export function SafeguardBoard() {
  const [enabled, setEnabled] = useState<readonly Safeguard[]>([]);
  const open = uncovered(enabled);
  const toggle = (s: Safeguard) =>
    setEnabled(
      enabled.includes(s) ? enabled.filter((x) => x !== s) : [...enabled, s],
    );

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEnabled(ALL_SAFEGUARDS)}
        >
          Turn everything on
        </button>
        <button type="button" className="btn" onClick={() => setEnabled([])}>
          Queues only
        </button>
      </div>
      <div className="grid gap-[18px] md:grid-cols-2">
        <fieldset className="grid content-start gap-1.5">
          <legend className="mb-1.5 font-display font-bold">Safeguards</legend>
          {ALL_SAFEGUARDS.map((s) => (
            <label
              key={s}
              className="flex items-start gap-2.5 rounded-md border border-line bg-bg px-2.5 py-1.5 text-[14.5px]"
            >
              <input
                type="checkbox"
                data-safeguard={s}
                className="mt-1 size-[17px] shrink-0"
                checked={enabled.includes(s)}
                onChange={() => toggle(s)}
              />
              <span>
                <b>{SAFEGUARD[s].name}</b>
                <span className="block text-[13.5px] text-mute">
                  {SAFEGUARD[s].text}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="grid content-start gap-1.5">
          <b className="mb-1.5 font-display">What can still go wrong</b>
          {HAZARDS.map((hazard) => {
            const covered = !open.includes(hazard.id);
            return (
              <div
                key={hazard.id}
                data-hazard={hazard.id}
                data-covered={covered}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-l-[5px] px-2.5 py-1.5 text-[14.5px] ${
                  covered
                    ? "border-allow bg-allow-soft"
                    : "border-deny bg-deny-soft"
                }`}
              >
                <span>{HAZARD[hazard.id]}</span>
                <Chip tone={covered ? "allow" : "deny"}>
                  {covered ? "covered" : "open"}
                </Chip>
              </div>
            );
          })}
        </div>
      </div>
      <p
        className="border-t border-dashed border-line pt-3.5 text-[15.5px]"
        aria-live="polite"
      >
        <b
          data-testid="guard-verdict"
          className={open.length === 0 ? "text-allow" : "text-deny"}
        >
          {open.length === 0
            ? "Every known gap is closed."
            : `${open.length} way${open.length === 1 ? "" : "s"} to lose or duplicate a filing remain${open.length === 1 ? "s" : ""}.`}
        </b>{" "}
        <span className="text-mute">
          {open.length === 0
            ? "A filing can be late. It cannot disappear without someone being told. Notice that two safeguards overlap on the first gap: for the thing you cannot afford to lose, one net is not enough."
            : "Queues alone turn most failures into delays, and leave these. Each safeguard closes one or two."}
        </span>
      </p>
    </>
  );
}
