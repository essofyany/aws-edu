"use client";

import { useState } from "react";

type Role = "execution" | "task";

const ROLE_NAME: Record<Role, string> = {
  execution: "Execution role",
  task: "Task role",
};

const ACTIONS: readonly { text: string; role: Role; why: string }[] = [
  {
    text: "Pull the image from ECR",
    role: "execution",
    why: "ECS pulls the image before your code exists as a process.",
  },
  {
    text: "Read an object from S3 in your code",
    role: "task",
    why: "Your application makes this call while it runs.",
  },
  {
    text: "Send the container's output to CloudWatch Logs",
    role: "execution",
    why: "The log driver belongs to the platform, not to your app.",
  },
  {
    text: "Put a message on an SQS queue",
    role: "task",
    why: "Application behaviour, so application permissions.",
  },
  {
    text: "Fetch DB_PASSWORD from Secrets Manager to inject at start",
    role: "execution",
    why: "ECS resolves the secrets listed in the task definition before the container starts.",
  },
  {
    text: "Fetch a secret with the SDK while handling a request",
    role: "task",
    why: "Same secret store, but now your code is the one asking.",
  },
];

export function RoleSorter() {
  const [answers, setAnswers] = useState<Readonly<Record<number, Role>>>({});
  const right = ACTIONS.filter((a, i) => answers[i] === a.role).length;

  return (
    <>
      <div className="grid gap-2">
        {ACTIONS.map((action, i) => {
          const given = answers[i];
          const correct = given === action.role;
          return (
            <div
              key={action.text}
              className={`grid gap-x-3 gap-y-1.5 rounded-lg border border-l-[5px] border-line bg-bg px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center ${
                given === undefined
                  ? ""
                  : correct
                    ? "border-l-allow"
                    : "border-l-deny"
              }`}
            >
              <b className="text-[15.5px]">{action.text}</b>
              <div className="flex gap-2">
                {(Object.keys(ROLE_NAME) as Role[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={given === role}
                    disabled={given !== undefined}
                    onClick={() => setAnswers({ ...answers, [i]: role })}
                    className={`choice rounded-full px-3 py-1 text-sm enabled:cursor-pointer ${
                      given !== undefined && role === action.role
                        ? "border-allow! bg-allow-soft!"
                        : ""
                    }`}
                  >
                    {ROLE_NAME[role]}
                  </button>
                ))}
              </div>
              {given !== undefined && (
                <p className="col-span-full text-[14.5px] text-mute">
                  <b>
                    {correct
                      ? "Right."
                      : `It is the ${ROLE_NAME[action.role].toLowerCase()}.`}
                  </b>{" "}
                  {action.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <b
          data-testid="role-score"
          className="font-display text-[22px] font-extrabold"
        >
          {right} / {ACTIONS.length} right
        </b>
        <button type="button" className="btn" onClick={() => setAnswers({})}>
          Start over
        </button>
      </div>
    </>
  );
}
