"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import { type AccessSetup, canReadSecret } from "../lib/secrets";

const SWITCHES: readonly {
  key: keyof AccessSetup;
  label: string;
  hint: string;
}[] = [
  {
    key: "identityAllows",
    label: "Role policy allows GetSecretValue on this secret",
    hint: "secretsmanager:GetSecretValue on …:secret:acme/prod/db-*",
  },
  {
    key: "customerKey",
    label: "Secret is encrypted with a customer managed key",
    hint: "Instead of the default AWS managed key",
  },
  {
    key: "keyAllows",
    label: "Role may use that key",
    hint: "kms:Decrypt on the key",
  },
  {
    key: "resourceDeny",
    label: "Secret's resource policy denies this role",
    hint: "An explicit Deny attached to the secret",
  },
];

export function AccessChecker() {
  const [setup, setSetup] = useState<AccessSetup>({
    identityAllows: true,
    customerKey: true,
    keyAllows: false,
    resourceDeny: false,
  });
  const result = canReadSecret(setup);

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="grid content-start gap-2">
        {SWITCHES.map((s) => (
          <label
            key={s.key}
            htmlFor={`access-${s.key}`}
            className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-lg border border-line bg-bg px-[11px] py-[9px] text-[14.5px] ${
              s.key === "keyAllows" && !setup.customerKey ? "opacity-45" : ""
            }`}
          >
            <input
              type="checkbox"
              id={`access-${s.key}`}
              className="mt-[3px] size-[18px]"
              checked={setup[s.key]}
              disabled={s.key === "keyAllows" && !setup.customerKey}
              onChange={() => setSetup({ ...setup, [s.key]: !setup[s.key] })}
            />
            <span>
              <b>{s.label}</b>
              <small className="block font-mono text-[12.5px] text-mute">
                {s.hint}
              </small>
            </span>
          </label>
        ))}
      </div>
      <div>
        <CheckList checks={result.checks} />
        <div className="mt-1.5 flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5">
          <Stamp
            key={JSON.stringify(setup)}
            allowed={result.allowed}
            small
            testId="access-stamp"
          />
          <p
            className="flex-[1_1_200px] text-[15px] text-mute"
            aria-live="polite"
          >
            {result.allowed
              ? "The role receives the value."
              : "AccessDeniedException. On ECS, a task whose execution role fails here never starts."}
          </p>
        </div>
      </div>
    </div>
  );
}
