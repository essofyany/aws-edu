"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { effectiveTtl, type TtlPolicy } from "../lib/cache";

const HEADERS: Record<
  string,
  { label: string; origin: { maxAge?: number; noStore?: boolean } }
> = {
  none: { label: "(no Cache-Control header)", origin: {} },
  minute: { label: "Cache-Control: max-age=60", origin: { maxAge: 60 } },
  hour: { label: "Cache-Control: max-age=3600", origin: { maxAge: 3600 } },
  year: {
    label: "Cache-Control: max-age=31536000, immutable",
    origin: { maxAge: 31_536_000 },
  },
  nostore: { label: "Cache-Control: no-store", origin: { noStore: true } },
};

const POLICIES: Record<string, { label: string; policy: TtlPolicy }> = {
  normal: {
    label: "minimum 0 · default 1 day · maximum 1 year",
    policy: { min: 0, def: 86_400, max: 31_536_000 },
  },
  capped: {
    label: "minimum 0 · default 5 minutes · maximum 10 minutes",
    policy: { min: 0, def: 300, max: 600 },
  },
  forced: {
    label: "minimum 1 hour · default 1 day · maximum 1 year",
    policy: { min: 3600, def: 86_400, max: 31_536_000 },
  },
};

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";

function duration(seconds: number): string {
  if (seconds === 0) return "not cached";
  if (seconds < 3600)
    return `${seconds / 60} minute${seconds === 60 ? "" : "s"}`;
  if (seconds < 86_400)
    return `${seconds / 3600} hour${seconds === 3600 ? "" : "s"}`;
  if (seconds < 31_536_000)
    return `${seconds / 86_400} day${seconds === 86_400 ? "" : "s"}`;
  return "1 year";
}

export function TtlSim() {
  const [header, setHeader] = useState("none");
  const [policyId, setPolicyId] = useState("normal");
  const { origin } = HEADERS[header];
  const { policy } = POLICIES[policyId];
  const ttl = effectiveTtl(policy, origin);

  let why: string;
  if (origin.noStore) {
    why =
      policy.min === 0
        ? "The origin said not to store it and the minimum is zero, so CloudFront obeys."
        : "The origin said not to store it, but the policy's minimum is above zero and wins. CloudFront caches it anyway.";
  } else if (origin.maxAge === undefined) {
    why = "The origin gave no instruction, so the policy's default applies.";
  } else if (ttl === origin.maxAge) {
    why =
      "The origin's max-age is within the policy's limits, so it is used as it is.";
  } else {
    why =
      ttl === policy.max
        ? "The origin asked for longer than the policy's maximum, so the maximum applies."
        : "The origin asked for less than the policy's minimum, so the minimum applies.";
  }

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 text-[15px]">
        <label
          htmlFor="ttl-header"
          className="flex flex-wrap items-center gap-2"
        >
          The origin answers with
          <select
            id="ttl-header"
            className={`${SELECT} font-mono text-[13.5px]`}
            value={header}
            onChange={(e) => setHeader(e.target.value)}
          >
            {Object.entries(HEADERS).map(([key, h]) => (
              <option key={key} value={key}>
                {h.label}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="ttl-policy"
          className="flex flex-wrap items-center gap-2"
        >
          The cache policy says
          <select
            id="ttl-policy"
            className={SELECT}
            value={policyId}
            onChange={(e) => setPolicyId(e.target.value)}
          >
            {Object.entries(POLICIES).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <b className="font-display text-[22px] font-extrabold">
          The edge keeps it for:{" "}
          <span data-testid="ttl-result">{duration(ttl)}</span>
        </b>
        <Chip>{ttl.toLocaleString("en-US")} seconds</Chip>
      </div>
      <p className="text-[15.5px] text-mute">{why}</p>
    </>
  );
}
