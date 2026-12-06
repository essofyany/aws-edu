"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import { type ConnectSetup, connectToCluster } from "../lib/connect";

type Flag = Exclude<keyof ConnectSetup, "engine">;

const SWITCHES: readonly (readonly [Flag, string])[] = [
  ["insideVpc", "The app runs inside the cluster's VPC"],
  ["portOpen", "Cluster's security group allows 27017 from the app"],
  ["tls", "Connection string has tls=true and the CA bundle"],
  ["retryWritesOff", "Connection string has retryWrites=false"],
  ["passwordRight", "The password is the current one"],
];

const CONNECT_LABELS = ["Connected", "Refused"] as const;

export function ConnectChecker() {
  const [setup, setSetup] = useState<ConnectSetup>({
    insideVpc: true,
    portOpen: true,
    tls: true,
    engine: "5.0",
    retryWritesOff: false,
    passwordRight: true,
  });
  const result = connectToCluster(setup);

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="grid content-start gap-2">
        <label
          htmlFor="connect-engine"
          className="flex items-center gap-2 text-[15px]"
        >
          Cluster engine version
          <select
            id="connect-engine"
            className="rounded border border-line bg-bg px-2 py-1"
            value={setup.engine}
            onChange={(e) =>
              setSetup({
                ...setup,
                engine: e.target.value as ConnectSetup["engine"],
              })
            }
          >
            <option value="5.0">5.0</option>
            <option value="8.0">8.0 (8.0.2 or later)</option>
          </select>
        </label>
        {SWITCHES.map(([key, label]) => (
          <label
            key={key}
            className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2 text-[14.5px]"
          >
            <input
              type="checkbox"
              id={`connect-${key}`}
              className="size-[18px] shrink-0"
              checked={setup[key]}
              onChange={() => setSetup({ ...setup, [key]: !setup[key] })}
            />
            {label}
          </label>
        ))}
      </div>
      <div>
        <CheckList checks={result.checks} />
        <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-dashed border-line pt-3.5">
          <div className="flex flex-wrap items-center gap-4">
            <Stamp
              key={JSON.stringify(setup)}
              allowed={result.ok}
              labels={CONNECT_LABELS}
              small
              testId="connect-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              {result.ok
                ? "The driver connects, finds the primary and the replicas, and is ready."
                : "The first two failures look identical from the app: a long wait, then a timeout."}
            </p>
          </div>
          {result.error && (
            <div>
              <div className="mb-1 font-mono text-xs font-semibold text-mute uppercase">
                Roughly what the driver reports
              </div>
              <code
                data-testid="connect-error"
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
