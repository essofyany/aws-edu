"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { recordOptions, type TargetKind } from "../lib/dns";

const TARGETS: Record<TargetKind, string> = {
  aws: "an AWS load balancer",
  ip: "a fixed IP address",
  domain: "a name at another company",
};

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";

export function RecordChooser() {
  const [apex, setApex] = useState(true);
  const [target, setTarget] = useState<TargetKind>("aws");
  const options = recordOptions({ apex, target });
  const best = options.find((o) => o.best);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15.5px]">
        I want
        <select
          id="record-name"
          aria-label="Name"
          className={SELECT}
          value={apex ? "apex" : "sub"}
          onChange={(e) => setApex(e.target.value === "apex")}
        >
          <option value="apex">acme.example (the bare domain)</option>
          <option value="sub">api.acme.example (a subdomain)</option>
        </select>
        to point at
        <select
          id="record-target"
          aria-label="Target"
          className={SELECT}
          value={target}
          onChange={(e) => setTarget(e.target.value as TargetKind)}
        >
          {(Object.keys(TARGETS) as TargetKind[]).map((t) => (
            <option key={t} value={t}>
              {TARGETS[t]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2" aria-live="polite">
        {options.map((o) => (
          <div
            key={o.type}
            data-record={o.type}
            data-ok={o.ok}
            className={`grid grid-cols-[92px_minmax(0,1fr)] items-baseline gap-3 rounded-lg border border-l-[5px] px-3 py-2.5 text-[15px] ${
              o.best
                ? "border-accent bg-accent-soft"
                : o.ok
                  ? "border-line border-l-allow bg-bg"
                  : "border-line border-l-deny bg-bg"
            }`}
          >
            <b className="font-mono">
              <span className={o.ok ? "text-allow" : "text-deny"}>
                {o.ok ? "✓" : "✕"}
              </span>{" "}
              {o.type}
            </b>
            <span>
              {o.best && (
                <>
                  <Chip tone="allow">use this</Chip>{" "}
                </>
              )}
              {o.why}
            </span>
          </div>
        ))}
      </div>
      {!best && (
        <Note>
          <span data-testid="record-none">
            No record type fits. The usual ways out: put an AWS resource such as
            CloudFront in front and alias to that, or serve the site from{" "}
            <code>www</code> with a CNAME and redirect the bare domain to it.
          </span>
        </Note>
      )}
    </>
  );
}
