"use client";

import { useState } from "react";
import { Chip, Stamp } from "@/components/ui";
import {
  POLICIES,
  POLICY_NAMES,
  type PolicyName,
  REQUESTS,
  type RequestId,
  requestById,
  S3_ONLY_BOUNDARY,
} from "../data/world";
import { type Decision, evaluate } from "../lib/policy-engine";
import { DecisionReason } from "./decision-reason";

type StepState = "pass" | "stop" | "skip";
interface Step {
  question: string;
  state: StepState;
  answer: string;
}

function step(question: string, state: StepState, answer: string): Step {
  return { question, state, answer };
}

/** Turns one decision into the three checks AWS walks through. */
function toSteps(d: Decision, hasBoundary: boolean): Step[] {
  const q1 = "Does any statement explicitly Deny it?";
  const q2 = "Does any statement Allow it?";
  const q3 = "Is it inside the permissions boundary?";
  const boundaryIdle = hasBoundary
    ? step(q3, "skip", "Not reached.")
    : step(q3, "skip", "No boundary is set, so this check is skipped.");

  switch (d.kind) {
    case "explicit-deny":
      return [
        step(q1, "stop", `Yes: ${d.decidedBy}. The walk ends here.`),
        step(q2, "skip", "Not reached."),
        boundaryIdle,
      ];
    case "implicit-deny":
      return [
        step(q1, "pass", "No matching Deny. Keep going."),
        step(
          q2,
          "stop",
          "No. Nothing attached allows this action on this resource.",
        ),
        boundaryIdle,
      ];
    case "boundary-deny":
      return [
        step(q1, "pass", "No matching Deny. Keep going."),
        step(q2, "pass", `Yes: ${d.decidedBy}.`),
        step(q3, "stop", "No. The boundary only permits S3 actions."),
      ];
    case "allow":
      return [
        step(q1, "pass", "No matching Deny. Keep going."),
        step(q2, "pass", `Yes: ${d.decidedBy}.`),
        hasBoundary
          ? step(q3, "pass", "Yes. The boundary permits it too.")
          : boundaryIdle,
      ];
  }
}

const DOT: Record<StepState, string> = {
  pass: "border-allow bg-allow-soft text-allow",
  stop: "border-deny bg-deny-soft text-deny",
  skip: "border-line bg-panel",
};
const DOT_BASE =
  "grid size-[34px] place-items-center rounded-full border-2 font-mono text-[13px] font-semibold";
const ROW = "grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-2.5";
const TOGGLE =
  "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-lg border border-line bg-bg px-[11px] py-[9px] text-[14.5px]";

export function PolicySimulator() {
  const [requestId, setRequestId] = useState<RequestId>("read");
  const [attached, setAttached] = useState<readonly PolicyName[]>([
    "ReadReports",
  ]);
  const [boundary, setBoundary] = useState(false);

  const request = requestById(requestId);
  const decision = evaluate(
    attached.map((n) => POLICIES[n]),
    request,
    boundary ? S3_ONLY_BOUNDARY : undefined,
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor="sim-request">The request: someone wants to</label>
        <select
          id="sim-request"
          className="rounded border border-line bg-bg px-2 py-1"
          value={requestId}
          onChange={(e) => setRequestId(e.target.value as RequestId)}
        >
          {REQUESTS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.text}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-2">
          {POLICY_NAMES.map((name) => (
            <label key={name} htmlFor={`sim-${name}`} className={TOGGLE}>
              <input
                type="checkbox"
                id={`sim-${name}`}
                className="mt-[3px] size-[18px]"
                checked={attached.includes(name)}
                onChange={() =>
                  setAttached((a) =>
                    a.includes(name)
                      ? a.filter((n) => n !== name)
                      : [...a, name],
                  )
                }
              />
              <span>
                <b>{name}</b>{" "}
                <Chip
                  tone={POLICIES[name].effect === "Allow" ? "allow" : "deny"}
                >
                  {POLICIES[name].effect}
                </Chip>
                <small className="block font-mono text-[12.5px] text-mute">
                  {POLICIES[name].plain}
                </small>
              </span>
            </label>
          ))}
          <label htmlFor="sim-boundary" className={TOGGLE}>
            <input
              type="checkbox"
              id="sim-boundary"
              className="mt-[3px] size-[18px]"
              checked={boundary}
              onChange={() => setBoundary((b) => !b)}
            />
            <span>
              <b>S3OnlyBoundary</b> <Chip>boundary</Chip>
              <small className="block font-mono text-[12.5px] text-mute">
                Ceiling: nothing outside S3 can be granted
              </small>
            </span>
          </label>
        </div>
        <div>
          <ol className="grid">
            <li className={ROW}>
              <span className={`${DOT_BASE} ${DOT.pass}`}>0</span>
              <div>
                <h4 className="mt-1 mb-0.5 text-[16.5px] font-bold">
                  Start: denied by default
                </h4>
                <p className="text-[14.5px] text-mute">
                  <code>{request.action}</code> on{" "}
                  <code>{request.resource}</code>
                </p>
              </div>
            </li>
            {toSteps(decision, boundary).map((s, i) => (
              <li
                key={s.question}
                data-state={s.state}
                className={`${ROW} ${s.state === "skip" ? "opacity-40" : ""}`}
              >
                <span className={`${DOT_BASE} ${DOT[s.state]}`}>{i + 1}</span>
                <div>
                  <h4 className="mt-1 mb-0.5 text-[16.5px] font-bold">
                    {s.question}
                  </h4>
                  <p className="text-[14.5px] text-mute">{s.answer}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-1.5 flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5">
            <Stamp
              key={`${requestId}-${attached.join()}-${boundary}`}
              allowed={decision.allowed}
              small
              testId="sim-stamp"
            />
            <p className="flex-[1_1_220px] text-[15px] text-mute">
              <DecisionReason decision={decision} />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
