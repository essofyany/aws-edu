"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import {
  deployVersion,
  emptyRelease,
  type Release,
  rollback,
  runningVersion,
  type TagStrategy,
  type Version,
} from "../lib/image";

const VERSIONS: readonly Version[] = [
  { version: 1, sha: "a1b2c3d" },
  { version: 2, sha: "e4f5a6b" },
  { version: 3, sha: "9c8d7e6" },
];

export function TagSim() {
  const [strategy, setStrategy] = useState<TagStrategy>("latest");
  const [state, setState] = useState<Release>(() =>
    deployVersion(emptyRelease(), "latest", VERSIONS[0]),
  );
  const [rolledBack, setRolledBack] = useState(false);

  const reset = (next: TagStrategy) => {
    setStrategy(next);
    setState(deployVersion(emptyRelease(), next, VERSIONS[0]));
    setRolledBack(false);
  };
  const built = state.revisions.length;
  const running = runningVersion(state);
  // Revision n was registered for version n, so that is what a rollback to it should run.
  const wrong = running !== state.active;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[15px]">
          <legend className="sr-only">How images are tagged</legend>
          <span className="font-semibold">Tag every build as:</span>
          {(["latest", "sha"] as const).map((value) => (
            <label key={value} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="tag-strategy"
                id={`tag-strategy-${value}`}
                checked={strategy === value}
                onChange={() => reset(value)}
              />
              {value === "latest" ? "latest" : "the commit SHA"}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn btn-primary"
          disabled={built >= VERSIONS.length}
          onClick={() => {
            setState(deployVersion(state, strategy, VERSIONS[built]));
            setRolledBack(false);
          }}
        >
          Deploy the next version
        </button>
        <button
          type="button"
          className="btn"
          disabled={state.active <= 1}
          onClick={() => {
            setState(rollback(state));
            setRolledBack(true);
          }}
        >
          Roll back one revision
        </button>
        <button type="button" className="btn" onClick={() => reset(strategy)}>
          Start over
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg bg-code p-3">
          <b className="font-display">Tags in ECR</b>
          <ul className="mt-1.5 grid gap-1 font-mono text-[13px]">
            {Object.entries(state.tags).map(([tag, version]) => (
              <li key={tag}>
                acme-api:{tag} → code of version {version}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-code p-3">
          <b className="font-display">Task definition revisions</b>
          <ul className="mt-1.5 grid gap-1 font-mono text-[13px]">
            {state.revisions.map((r) => (
              <li
                key={r.no}
                className={
                  r.no === state.active
                    ? "font-semibold text-accent"
                    : "text-mute"
                }
              >
                acme-api:{r.no} runs image {r.image}
                {r.no === state.active && " ← the service"}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <b className="font-display text-[22px] font-extrabold">
          Users get <span data-testid="tag-running">version {running}</span>
        </b>
        {rolledBack && (
          <Chip tone={wrong ? "deny" : "allow"}>
            <span data-testid="tag-verdict">
              {wrong ? "the rollback changed nothing" : "the rollback worked"}
            </span>
          </Chip>
        )}
      </div>
      <Note>
        {strategy === "latest"
          ? "Every revision says acme-api:latest, and latest now points at the newest build. Going back to an older revision starts tasks from the same new image. Deploy twice, roll back, and look at what users get."
          : "Every revision names the exact build it was made for, so an old revision means old code. You can also read off which commit is in production."}
      </Note>
    </>
  );
}
