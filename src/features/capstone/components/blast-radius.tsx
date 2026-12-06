"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { blastRadius, type Exposure, type Service } from "../lib/access";

const SERVICES: Record<Service, string> = {
  portal: "Portal (public, most exposed)",
  dashboard: "Dashboard",
  api: "API",
  docgen: "Doc-gen",
  efiling: "E-filing service",
  email: "Email service",
};

const JEWELS: readonly { id: Exposure; name: string; harm: string }[] = [
  {
    id: "case-database",
    name: "The database password",
    harm: "every case and every answer ever submitted",
  },
  {
    id: "documents",
    name: "Stored documents",
    harm: "every generated petition and order",
  },
  {
    id: "court-filing",
    name: "The court's credentials",
    harm: "filing false cases in the court's name",
  },
  {
    id: "send-mail",
    name: "The mail key",
    harm: "writing to citizens as the court",
  },
];

export function BlastRadius() {
  const [service, setService] = useState<Service>("portal");
  const [shared, setShared] = useState(true);
  const radius = blastRadius(service, shared);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label
          htmlFor="blast-service"
          className="flex flex-wrap items-center gap-2"
        >
          An attacker takes over
          <select
            id="blast-service"
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={service}
            onChange={(e) => setService(e.target.value as Service)}
          >
            {(Object.keys(SERVICES) as Service[]).map((key) => (
              <option key={key} value={key}>
                {SERVICES[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            id="blast-shared"
            className="size-[18px]"
            checked={shared}
            onChange={() => setShared(!shared)}
          />
          All six services share one IAM role
        </label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {JEWELS.map((jewel) => {
          const exposed = radius.exposes.includes(jewel.id);
          return (
            <div
              key={jewel.id}
              data-jewel={jewel.id}
              data-exposed={exposed}
              className={`grid gap-1 rounded-lg border border-l-[5px] px-3 py-2 ${
                exposed
                  ? "border-deny bg-deny-soft"
                  : "border-allow bg-allow-soft"
              }`}
            >
              <span className="flex flex-wrap items-center justify-between gap-2">
                <b className="text-[15px]">{jewel.name}</b>
                <Chip tone={exposed ? "deny" : "allow"}>
                  {exposed ? "reachable" : "out of reach"}
                </Chip>
              </span>
              <span className="text-[13.5px] text-mute">{jewel.harm}</span>
            </div>
          );
        })}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b className={radius.exposes.length === 0 ? "text-allow" : "text-deny"}>
          <span data-testid="blast-count">{radius.exposes.length} of 4</span>{" "}
          within the attacker&apos;s reach.
        </b>{" "}
        <span className="text-mute">
          {radius.resources.length === 0
            ? "This service's role has no permissions at all."
            : `Its role carries ${radius.resources.length} permission${radius.resources.length === 1 ? "" : "s"}.`}
        </span>
      </p>
      <Note>
        {shared
          ? "With one shared role, a bug in the public portal is a breach of everything. Untick the box."
          : "Each service carries only what its own code uses, so a break-in stops where it started. The network rules are a second wall: even a stolen database password is useless from a task the database refuses to talk to."}
      </Note>
    </>
  );
}
