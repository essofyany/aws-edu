"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import { HEALTHY_PATH, type RequestSetup, traceRequest } from "../lib/balancer";

const SWITCHES: readonly {
  title: string;
  items: readonly (readonly [keyof RequestSetup, string])[];
}[] = [
  {
    title: "DNS and certificate",
    items: [
      ["dnsRecord", "Route 53 has an alias record for api.acme.example"],
      ["certValid", "The certificate on the listener covers api.acme.example"],
    ],
  },
  {
    title: "Load balancer",
    items: [
      ["balancerOpen", "Its security group allows 443 from the internet"],
      ["ruleMatches", "A listener rule matches this host"],
    ],
  },
  {
    title: "Targets",
    items: [
      ["targetsRegistered", "The target group has registered tasks"],
      ["targetReachable", "The tasks' security group allows the load balancer"],
      ["appResponds", "The app answers the request"],
    ],
  },
];

export function RequestTracer() {
  const [setup, setSetup] = useState<RequestSetup>({
    ...HEALTHY_PATH,
    targetReachable: false,
  });
  const result = traceRequest(setup);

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
                  id={`path-${key}`}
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
          onClick={() => setSetup(HEALTHY_PATH)}
        >
          Repair everything
        </button>
      </div>
      <div>
        <p className="font-mono text-[13.5px] text-mute">
          GET https://api.acme.example/orders
        </p>
        <CheckList checks={result.checks} />
        <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-dashed border-line pt-3.5">
          <div className="flex flex-wrap items-center gap-4">
            <Stamp
              key={JSON.stringify(setup)}
              allowed={result.ok}
              labels={[result.status, result.status]}
              small
              testId="tracer-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              <b className="text-ink">The user sees:</b>{" "}
              <span data-testid="tracer-sees">{result.sees}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
