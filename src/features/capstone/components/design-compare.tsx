"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { type Design, type Failure, outcome } from "../lib/reliability";
import { CITIZEN, DESIGN_NAME, EMAIL, FAILURES, FILING } from "./failure-text";

export function DesignCompare() {
  const [failure, setFailure] = useState<Failure>("email-down");

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15px]">
        <label htmlFor="compare-failure">
          While a submission is in flight,
        </label>
        <select
          id="compare-failure"
          className="max-w-full rounded border border-line bg-bg px-2 py-1"
          value={failure}
          onChange={(e) => setFailure(e.target.value as Failure)}
        >
          {(Object.keys(FAILURES) as Failure[]).map((key) => (
            <option key={key} value={key}>
              {FAILURES[key].label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {(["direct", "queued"] as Design[]).map((design) => {
          const result = outcome(failure, design);
          const filing = FILING[result.filing];
          return (
            <div
              key={design}
              className={`grid content-start gap-2 rounded-lg border border-l-[5px] p-3 ${
                filing.good
                  ? "border-allow bg-allow-soft"
                  : "border-deny bg-deny-soft"
              }`}
            >
              <b className="font-display text-[17px]">{DESIGN_NAME[design]}</b>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[14.5px]">
                <dt className="text-mute">The citizen</dt>
                <dd data-testid={`compare-${design}-citizen`}>
                  {CITIZEN[result.citizen]}
                </dd>
                <dt className="text-mute">The filing</dt>
                <dd>
                  <Chip tone={filing.good ? "allow" : "deny"}>
                    <span data-testid={`compare-${design}-filing`}>
                      {filing.text}
                    </span>
                  </Chip>
                </dd>
                <dt className="text-mute">The emails</dt>
                <dd>{EMAIL[result.email]}</dd>
              </dl>
              <p className="text-[14.5px] text-mute">
                {FAILURES[failure][design]}
              </p>
            </div>
          );
        })}
      </div>
    </>
  );
}
