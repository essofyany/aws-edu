"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";

interface Progress {
  snapshot: boolean;
  copy: boolean;
  attached: boolean;
  message: string;
}

const START: Progress = {
  snapshot: false,
  copy: false,
  attached: false,
  message: "Goal: get the data on vol-data to the new server in zone b.",
};

const BOX = "grid content-start gap-2 rounded-lg bg-code p-2.5";
const ITEM =
  "rounded-lg border-[1.5px] border-line bg-panel px-2.5 py-2 text-[14.5px]";

export function EbsPuzzle() {
  const [p, setP] = useState<Progress>(START);

  return (
    <>
      <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className={BOX}>
          <div className="text-center font-mono text-xs font-semibold text-mute">
            eu-west-1a
          </div>
          <div className={ITEM}>
            <b>vol-data</b> <Chip>EBS · 100 GiB</Chip>
            <div className="text-mute">
              Your data, detached from an old server
            </div>
          </div>
        </div>
        <div className="grid content-center justify-items-center gap-1 px-2 text-center">
          <span className="font-mono text-xs font-semibold text-mute uppercase">
            Region-wide
          </span>
          <div
            className={`${ITEM} ${p.snapshot ? "border-accent bg-accent-soft" : "opacity-40"}`}
          >
            <b>snap-01</b>
            <div className="text-mute">
              {p.snapshot ? "Snapshot" : "No snapshot yet"}
            </div>
          </div>
        </div>
        <div className={BOX}>
          <div className="text-center font-mono text-xs font-semibold text-mute">
            eu-west-1b
          </div>
          <div className={ITEM}>
            <b>New server</b>{" "}
            <Chip tone={p.attached ? "allow" : "neutral"}>
              {p.attached ? "data attached" : "no data disk"}
            </Chip>
          </div>
          {p.copy && (
            <div className={`${ITEM} border-accent`}>
              <b>vol-data-copy</b> <Chip>EBS · 100 GiB</Chip>
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn"
          disabled={p.attached}
          onClick={() =>
            setP({
              ...p,
              message:
                "Refused. A volume can only attach to an instance in its own zone, and vol-data lives in zone a.",
            })
          }
        >
          Attach vol-data to the new server
        </button>
        <button
          type="button"
          className="btn"
          disabled={p.snapshot}
          onClick={() =>
            setP({
              ...p,
              snapshot: true,
              message:
                "Snapshot taken. It is a backup of the volume stored for the whole region, so it is not tied to zone a.",
            })
          }
        >
          Take a snapshot
        </button>
        <button
          type="button"
          className="btn"
          disabled={!p.snapshot || p.copy}
          onClick={() =>
            setP({
              ...p,
              copy: true,
              message:
                "A new volume was created from the snapshot, this time in zone b.",
            })
          }
        >
          Create a volume from it in zone b
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!p.copy || p.attached}
          onClick={() =>
            setP({
              ...p,
              attached: true,
              message:
                "Attached. Same zone, so it works. The data has moved from zone a to zone b.",
            })
          }
        >
          Attach the copy
        </button>
        <button type="button" className="btn" onClick={() => setP(START)}>
          Start over
        </button>
      </div>
      <Note>
        <span data-testid="ebs-message" aria-live="polite">
          {p.message}
        </span>
      </Note>
    </>
  );
}
