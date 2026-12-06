"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import {
  type DeliveryState,
  INITIAL_DELIVERY,
  redeploy,
  refresh,
  rotate,
  works,
} from "../lib/secrets";

const TASKS = [
  {
    id: "injected",
    name: "Task A: injected at start",
    how: "The secrets block of the task definition. ECS reads the value once and sets an environment variable.",
  },
  {
    id: "fetched",
    name: "Task B: fetches with the SDK",
    how: "The code calls Secrets Manager itself and keeps the answer in a short cache.",
  },
] as const;

export function DeliverySim() {
  const [state, setState] = useState<DeliveryState>(INITIAL_DELIVERY);
  const [message, setMessage] = useState(
    "Both tasks hold version 1, and both can log in. Rotate the secret and see who notices.",
  );
  const step = (next: DeliveryState, text: string) => {
    setState(next);
    setMessage(text);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 rounded-lg border-[1.5px] border-accent bg-accent-soft px-3.5 py-2.5">
        <b className="font-display text-lg">Secrets Manager</b>
        <span className="text-[15px]">
          acme/prod/db is at{" "}
          <b data-testid="delivery-current">version {state.current}</b>, and the
          database only accepts that one.
        </span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {TASKS.map((task) => {
          const ok = works(state, task.id);
          return (
            <div
              key={task.id}
              className={`grid content-start gap-1.5 rounded-lg border border-l-[5px] border-line bg-bg p-3 ${
                ok ? "border-l-allow" : "border-l-deny"
              }`}
            >
              <b className="font-display">{task.name}</b>
              <span className="text-[14.5px] text-mute">{task.how}</span>
              <span className="flex flex-wrap items-center gap-2 text-[15px]">
                holds version {state[task.id]}
                <span data-testid={`delivery-${task.id}`}>
                  <Chip tone={ok ? "allow" : "deny"}>
                    {ok ? "connected" : "login fails"}
                  </Chip>
                </span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() =>
            step(
              rotate(state),
              "Rotated. The database has a new password, and neither task knows yet. Their next connection attempt is refused.",
            )
          }
        >
          Rotate the secret
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            step(
              refresh(state),
              "Task B's cache ran out, it asked again and got the current version. No restart, no deployment.",
            )
          }
        >
          Task B&apos;s cache expires
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            step(
              redeploy(state),
              "A forced deployment replaced task A. ECS read the secret again while starting the new one.",
            )
          }
        >
          Force a new deployment
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            step(INITIAL_DELIVERY, "Back to version 1 everywhere.")
          }
        >
          Start over
        </button>
      </div>
      <Note>
        <span data-testid="delivery-message" aria-live="polite">
          {message}
        </span>
      </Note>
    </>
  );
}
