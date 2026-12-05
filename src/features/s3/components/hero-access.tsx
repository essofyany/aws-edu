"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { evaluateAccess, type Requester } from "../lib/access";
import { useS3Store } from "../store/s3-store";
import { HTTP_LABELS, REQUESTER_IDS, REQUESTERS } from "./requesters";

export function HeroAccess() {
  const bucket = useS3Store((s) => s.bucket);
  const [who, setWho] = useState<Requester>("stranger");
  const result = evaluateAccess(bucket, who);
  const deciding = result.checks.find((c) => !c.ok) ?? result.checks.at(-1);

  return (
    <div className="grid items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Can{" "}
        <select
          id="hero-who"
          aria-label="Requester"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={who}
          onChange={(e) => setWho(e.target.value as Requester)}
        >
          {REQUESTER_IDS.map((id) => (
            <option key={id} value={id}>
              {REQUESTERS[id]}
            </option>
          ))}
        </select>{" "}
        open this file?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${who}-${result.allowed}`}
          allowed={result.allowed}
          labels={HTTP_LABELS}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <code>GET s3://acme-reports/2026/q1/report.pdf</code>{" "}
        {deciding?.question} <b className="text-ink">{deciding?.detail}</b>
      </p>
    </div>
  );
}
