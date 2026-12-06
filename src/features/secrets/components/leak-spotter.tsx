"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";

const LINES: readonly {
  file: string;
  code: string;
  leak: boolean;
  why: string;
}[] = [
  {
    file: "Dockerfile",
    code: "ENV DB_PASSWORD=hunter2",
    leak: true,
    why: "Baked into the image. Anyone who can pull it can read it.",
  },
  {
    file: "task definition",
    code: '"environment": [{ "name": "LOG_LEVEL", "value": "info" }]',
    leak: false,
    why: "Plain configuration, nothing secret. This is what the environment block is for.",
  },
  {
    file: "task definition",
    code: '"environment": [{ "name": "DB_PASSWORD", "value": "hunter2" }]',
    leak: true,
    why: "Stored and shown in clear text to anyone who can view the task definition.",
  },
  {
    file: "task definition",
    code: '"secrets": [{ "name": "DB_PASSWORD", "valueFrom": "arn:aws:secretsmanager:…:secret:acme/prod/db" }]',
    leak: false,
    why: "Only a reference. The value is fetched at start and never written here.",
  },
  {
    file: "app.ts",
    code: 'console.log("connecting with", process.env.DB_PASSWORD);',
    leak: true,
    why: "Now the password is in CloudWatch Logs, readable by everyone with log access, for as long as the logs are kept.",
  },
  {
    file: "app.ts",
    code: "const client = new MongoClient(process.env.DB_URL);",
    leak: false,
    why: "Reads the injected value at run time and keeps it in memory. Nothing is written anywhere.",
  },
  {
    file: ".env (committed)",
    code: "PAYMENT_API_KEY=sk_live_EXAMPLE",
    leak: true,
    why: "In Git history for good. Remove the file, then replace the key, because deleting it does not un-leak it.",
  },
];

const LEAKS = LINES.filter((l) => l.leak).length;

export function LeakSpotter() {
  const [revealed, setRevealed] = useState<readonly number[]>([]);
  const found = revealed.filter((i) => LINES[i].leak).length;

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
        {LINES.map((line, i) => {
          const open = revealed.includes(i);
          return (
            <div
              key={line.code}
              className={`rounded-lg border border-l-[5px] border-line bg-bg ${
                open ? (line.leak ? "border-l-deny" : "border-l-allow") : ""
              }`}
            >
              <button
                type="button"
                disabled={open}
                onClick={() => setRevealed([...revealed, i])}
                className="grid w-full grid-cols-[minmax(0,1fr)] gap-1 px-3 py-2 text-left enabled:cursor-pointer enabled:hover:bg-accent-soft"
              >
                <span className="font-mono text-xs font-semibold text-mute uppercase">
                  {line.file}
                </span>
                <code className="block border-0 bg-transparent p-0 text-[13.5px] [overflow-wrap:anywhere]">
                  {line.code}
                </code>
              </button>
              {open && (
                <p className="px-3 pb-2.5 text-[14.5px] text-mute">
                  <Chip tone={line.leak ? "deny" : "allow"}>
                    {line.leak ? "leak" : "fine"}
                  </Chip>{" "}
                  {line.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <b
          data-testid="leak-score"
          className="font-display text-[22px] font-extrabold"
        >
          {found} of {LEAKS} leaks found
        </b>
        <button type="button" className="btn" onClick={() => setRevealed([])}>
          Start over
        </button>
      </div>
    </>
  );
}
