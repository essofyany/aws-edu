"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import { HEALTHY_SETUP, launchTask, type TaskSetup } from "../lib/task-launch";
import { TASK_LABELS } from "./hero-task";

const SWITCHES: readonly {
  title: string;
  items: readonly (readonly [keyof TaskSetup, string])[];
}[] = [
  {
    title: "Before the container exists",
    items: [
      ["executionRole", "Execution role can pull images and write logs"],
      [
        "registryReachable",
        "Task can reach ECR (public IP, NAT gateway or VPC endpoints)",
      ],
      ["imageExists", "The image tag exists in the repository"],
    ],
  },
  {
    title: "While it starts",
    items: [
      ["archMatches", "Image is built for the task's CPU (x86 or ARM)"],
      ["processStaysUp", "The main process starts and keeps running"],
      ["memoryEnough", "The app fits in the task's memory"],
    ],
  },
  {
    title: "Once it runs",
    items: [
      [
        "healthy",
        "App answers the health check, and the security group lets the load balancer in",
      ],
    ],
  },
];

export function TaskTracer() {
  const [setup, setSetup] = useState<TaskSetup>({
    ...HEALTHY_SETUP,
    registryReachable: false,
  });
  const result = launchTask(setup);

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="grid content-start gap-3">
        {SWITCHES.map((group) => (
          <fieldset key={group.title} className="grid gap-1.5">
            <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
              {group.title}
            </legend>
            {group.items.map(([key, label]) => (
              <label
                key={key}
                className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2 text-[14.5px]"
              >
                <input
                  type="checkbox"
                  id={`task-${key}`}
                  className="size-[18px] shrink-0"
                  checked={setup[key]}
                  onChange={() => setSetup({ ...setup, [key]: !setup[key] })}
                />
                {label}
              </label>
            ))}
          </fieldset>
        ))}
        <button
          type="button"
          className="btn justify-self-start"
          onClick={() => setSetup(HEALTHY_SETUP)}
        >
          Fix everything
        </button>
      </div>
      <div>
        <CheckList checks={result.checks} />
        <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-dashed border-line pt-3.5">
          <div className="flex flex-wrap items-center gap-4">
            <Stamp
              key={JSON.stringify(setup)}
              allowed={result.running}
              labels={TASK_LABELS}
              small
              testId="tracer-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              {result.running
                ? "All seven stages pass. The task is running and registered with the load balancer."
                : "The task stops here. A service will keep trying, and keep failing the same way, until this is fixed."}
            </p>
          </div>
          {result.error && (
            <div>
              <div className="mb-1 font-mono text-xs font-semibold text-mute uppercase">
                Stopped reason shown by ECS
              </div>
              <code
                data-testid="tracer-error"
                className="block px-2.5 py-1.5 break-words"
              >
                {result.error}
              </code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
