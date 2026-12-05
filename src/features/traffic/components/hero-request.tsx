"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type LinkId, pathWithFault, traceRequest } from "../lib/balancer";

type Scenario = LinkId | "none";

const SCENARIOS: Record<Scenario, string> = {
  none: "everything is wired up",
  dns: "the DNS record is missing",
  open: "the load balancer's security group blocks 443",
  cert: "the certificate is for another name",
  rule: "no listener rule matches",
  targets: "the target group is empty",
  reach: "the task's security group blocks the load balancer",
  app: "the app crashes while answering",
};

export function HeroRequest() {
  const [scenario, setScenario] = useState<Scenario>("targets");
  const result = traceRequest(pathWithFault(scenario));
  const deciding = result.checks.at(-1);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        What does the user get if{" "}
        <select
          id="hero-scenario"
          aria-label="Scenario"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as Scenario)}
        >
          {(Object.keys(SCENARIOS) as Scenario[]).map((s) => (
            <option key={s} value={s}>
              {SCENARIOS[s]}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={scenario}
          allowed={result.ok}
          labels={[result.status, result.status]}
          testId="hero-stamp"
        />
      </div>
      <div className="col-span-full grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <p className="max-w-none">
          <code>GET https://api.acme.example/orders</code>{" "}
          {result.ok
            ? `passes all ${result.checks.length} links between the browser and the app.`
            : `breaks at link ${result.checks.length} of 7. ${deciding?.detail.replace(/^No\. /, "")}`}
        </p>
        <p className="max-w-none">
          <b className="text-ink">The user sees:</b>{" "}
          <span data-testid="hero-sees">{result.sees}</span>
        </p>
      </div>
    </div>
  );
}
