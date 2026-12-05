"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { certCovers } from "../lib/dns";

const NAMES = ["acme.example", "*.acme.example"] as const;
const TRY = [
  "acme.example",
  "api.acme.example",
  "v2.api.acme.example",
  "acme.org",
] as const;

export function CertChecker() {
  const [onCert, setOnCert] = useState<readonly string[]>(["*.acme.example"]);
  const [host, setHost] = useState("acme.example");
  const match = certCovers(onCert, host.trim());

  return (
    <>
      <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
          Names on the certificate
        </legend>
        {NAMES.map((name) => (
          <label
            key={name}
            className="flex items-center gap-1.5 font-mono text-[14.5px]"
          >
            <input
              type="checkbox"
              id={`cert-name-${name === "acme.example" ? "apex" : "wildcard"}`}
              className="size-[18px]"
              checked={onCert.includes(name)}
              onChange={() =>
                setOnCert(
                  onCert.includes(name)
                    ? onCert.filter((n) => n !== name)
                    : [...onCert, name],
                )
              }
            />
            {name}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-2.5 text-[15px]">
        <label htmlFor="cert-host">A user visits https://</label>
        <input
          id="cert-host"
          type="text"
          value={host}
          spellCheck={false}
          autoComplete="off"
          className="min-w-[180px] flex-1 rounded border border-line bg-bg px-2.5 py-1.5 font-mono"
          onChange={(e) => setHost(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {TRY.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={host === name}
            onClick={() => setHost(name)}
            className="choice rounded-full px-3 py-1 font-mono text-[13.5px]"
          >
            {name}
          </button>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <span data-testid="cert-verdict">
          <Chip tone={match ? "allow" : "deny"}>
            {match ? "padlock" : "browser warning"}
          </Chip>
        </span>{" "}
        {match ? (
          <>
            Covered by <code>{match}</code>.
          </>
        ) : (
          <span className="text-mute">
            No name on the certificate matches. A wildcard covers exactly one
            level: <code>*.acme.example</code> matches{" "}
            <code>api.acme.example</code>, but not the bare{" "}
            <code>acme.example</code> and not <code>v2.api.acme.example</code>.
          </span>
        )}
      </p>
    </>
  );
}
