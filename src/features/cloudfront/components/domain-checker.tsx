"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { type DomainSetup, domainChecks } from "../lib/origin";

export function DomainChecker() {
  const [setup, setSetup] = useState<DomainSetup>({
    certRegion: "eu-west-1",
    certCoversName: true,
    alternateName: true,
    dnsAlias: true,
  });
  const checks = domainChecks(setup);
  const ok = checks.every((check) => check.ok);

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-2">
        <label
          htmlFor="domain-region"
          className="flex flex-wrap items-center gap-2"
        >
          The certificate was requested in
          <select
            id="domain-region"
            className="rounded border border-line bg-bg px-2 py-1"
            value={setup.certRegion}
            onChange={(e) => setSetup({ ...setup, certRegion: e.target.value })}
          >
            <option value="eu-west-1">eu-west-1 (Ireland)</option>
            <option value="us-east-1">us-east-1 (N. Virginia)</option>
          </select>
        </label>
        {(
          [
            ["certCoversName", "It covers www.acme.example"],
            ["alternateName", "The name is listed on the distribution"],
            ["dnsAlias", "A Route 53 alias points at the distribution"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              data-setting={key}
              className="size-[18px]"
              checked={setup[key]}
              onChange={() => setSetup({ ...setup, [key]: !setup[key] })}
            />
            {label}
          </label>
        ))}
      </div>
      <CheckList checks={checks} />
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="domain-verdict"
          className={ok ? "text-allow" : "text-deny"}
        >
          {ok
            ? "https://www.acme.example works."
            : "https://www.acme.example does not work yet."}
        </b>
      </p>
    </>
  );
}
