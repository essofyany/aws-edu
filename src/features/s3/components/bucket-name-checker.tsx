"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { validateBucketName } from "../lib/bucket-name";

export function BucketNameChecker() {
  const [name, setName] = useState("Acme_Reports");
  const rules = validateBucketName(name);
  const valid = rules.every((r) => r.ok);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="bucket-name" className="text-[15px]">
          Bucket name:
        </label>
        <input
          id="bucket-name"
          type="text"
          value={name}
          spellCheck={false}
          autoComplete="off"
          className="min-w-[200px] flex-1 rounded border border-line bg-bg px-2.5 py-1.5 font-mono text-[15px]"
          onChange={(e) => setName(e.target.value)}
        />
        <span data-testid="bucket-name-verdict">
          <Chip tone={valid ? "allow" : "deny"}>
            {valid ? "valid name" : "not allowed"}
          </Chip>
        </span>
      </div>
      <ul className="grid gap-1.5" aria-live="polite">
        {rules.map((rule) => (
          <li key={rule.id} className="flex items-baseline gap-2 text-[15px]">
            <span
              className={`font-mono font-semibold ${rule.ok ? "text-allow" : "text-deny"}`}
              aria-hidden="true"
            >
              {rule.ok ? "✓" : "✕"}
            </span>
            <span className={rule.ok ? "text-mute" : ""}>
              {rule.text}
              <span className="sr-only">
                {rule.ok ? " (passed)" : " (failed)"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
