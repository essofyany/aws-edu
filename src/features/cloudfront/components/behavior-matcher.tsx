"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { matchBehavior } from "../lib/behavior";

const BEHAVIORS = [
  {
    pattern: "/api/*",
    origin: "load balancer acme-api",
    caching: "no caching",
    why: "Answers differ per user and change constantly.",
  },
  {
    pattern: "/assets/*",
    origin: "bucket acme-web",
    caching: "cached for a year",
    why: "File names contain a hash, so a file never changes.",
  },
  {
    pattern: "*.jpg",
    origin: "bucket acme-images",
    caching: "cached for a day",
    why: "Photos change rarely.",
  },
  {
    pattern: "*",
    origin: "bucket acme-web",
    caching: "cached for five minutes",
    why: "The default. Pages such as index.html must pick up a release quickly.",
  },
] as const;

const SAMPLES = [
  "/assets/app.3f9a1c.js",
  "/api/orders/1042",
  "/photos/cat.jpg",
  "/api/avatar.jpg",
  "/index.html",
  "/API/orders",
];

export function BehaviorMatcher() {
  const [path, setPath] = useState(SAMPLES[0]);
  const matched = matchBehavior(BEHAVIORS, path);

  return (
    <>
      <div className="grid gap-2.5">
        <label
          htmlFor="behavior-path"
          className="flex flex-wrap items-center gap-2 text-[15px]"
        >
          A request for
          <input
            id="behavior-path"
            type="text"
            spellCheck={false}
            className="min-w-[180px] flex-1 rounded border border-line bg-bg px-2 py-1 font-mono text-[14px]"
            value={path}
            onChange={(e) => setPath(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="choice rounded-md px-2 py-1 font-mono text-[12.5px]"
              onClick={() => setPath(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>
      <ol className="grid gap-1.5">
        {BEHAVIORS.map((b, i) => {
          const hit = b === matched;
          return (
            <li
              key={b.pattern}
              data-pattern={b.pattern}
              data-matched={hit}
              className={`grid gap-x-3 gap-y-1 rounded-lg border border-l-[5px] px-3 py-2 sm:grid-cols-[minmax(0,110px)_minmax(0,1fr)_auto] sm:items-center ${
                hit
                  ? "border-allow bg-allow-soft"
                  : "border-line bg-bg opacity-65"
              }`}
            >
              <b className="font-mono text-[14px]">
                {i + 1}. {b.pattern}
              </b>
              <span className="text-[14.5px]">
                {b.origin}
                <span className="block text-[13px] text-mute">{b.why}</span>
              </span>
              <span className="justify-self-start">
                <Chip tone={hit ? "allow" : "neutral"}>{b.caching}</Chip>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-[15.5px]" aria-live="polite">
        <b>
          Handled by{" "}
          <code data-testid="behavior-match">
            {matched?.pattern ?? "nothing"}
          </code>
          .
        </b>{" "}
        <span className="text-mute">
          Patterns are tried from the top and the first match wins, so order
          matters. They are case-sensitive. The default catches whatever is
          left.
        </span>
      </p>
    </>
  );
}
