"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import {
  type ConnectMethod,
  type ConnectSetup,
  canConnect,
} from "../lib/connect";

const METHODS: Record<ConnectMethod, string> = {
  ssh: "SSH with a key pair",
  ssm: "Session Manager",
};

const SWITCHES: readonly (readonly [keyof ConnectSetup, string])[] = [
  ["publicIp", "Instance has a public IP"],
  ["sgAllowsSsh", "Security group allows port 22 from my IP"],
  ["hasKey", "I have the private key file"],
  ["instanceRole", "Instance has an IAM role for Systems Manager"],
  ["outbound", "Instance can reach AWS services outbound"],
];

const CONNECT_LABELS = ["Connected", "No way in"] as const;

export function ConnectChecker() {
  const [method, setMethod] = useState<ConnectMethod>("ssh");
  const [setup, setSetup] = useState<ConnectSetup>({
    publicIp: false,
    sgAllowsSsh: false,
    hasKey: true,
    instanceRole: true,
    outbound: true,
  });
  const result = canConnect(method, setup);

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="grid content-start gap-3">
        <fieldset className="flex flex-wrap gap-x-3.5 gap-y-1.5">
          <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
            I want to connect with
          </legend>
          {(Object.keys(METHODS) as ConnectMethod[]).map((m) => (
            <label key={m} className="flex items-center gap-1.5 text-[15px]">
              <input
                type="radio"
                name="connect-method"
                id={`connect-method-${m}`}
                checked={method === m}
                onChange={() => setMethod(m)}
              />
              {METHODS[m]}
            </label>
          ))}
        </fieldset>
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
            The situation
          </legend>
          {SWITCHES.map(([key, label]) => (
            <label
              key={key}
              className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2 text-[14.5px]"
            >
              <input
                type="checkbox"
                id={`connect-${key}`}
                className="size-[18px]"
                checked={setup[key]}
                onChange={() => setSetup({ ...setup, [key]: !setup[key] })}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
      <div>
        <CheckList checks={result.checks} />
        <div className="mt-1.5 flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5">
          <Stamp
            key={`${method}-${JSON.stringify(setup)}`}
            allowed={result.ok}
            labels={CONNECT_LABELS}
            small
            testId="connect-stamp"
          />
          <p
            className="flex-[1_1_200px] text-[15px] text-mute"
            aria-live="polite"
          >
            {method === "ssm"
              ? "Session Manager never looks at the public IP, port 22 or the key file."
              : "SSH needs all three: an address to aim at, an open port and the matching key."}
          </p>
        </div>
      </div>
    </div>
  );
}
