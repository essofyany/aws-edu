"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { REGION } from "../data/network";

const ZONES = ["a", "b", "c"] as const;
type Zone = (typeof ZONES)[number];
type Flags = Record<Zone, boolean>;

export function AzOutage() {
  const [servers, setServers] = useState<Flags>({
    a: true,
    b: false,
    c: false,
  });
  const [down, setDown] = useState<Flags>({ a: false, b: false, c: false });

  const serving = ZONES.filter((z) => servers[z] && !down[z]);
  const placed = ZONES.filter((z) => servers[z]).length;
  const up = serving.length > 0;

  return (
    <>
      <div className="rounded-[10px] border border-dashed border-line p-3">
        <div className="mb-2 font-mono text-xs font-semibold text-mute uppercase">
          Region {REGION} (Ireland)
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {ZONES.map((z) => (
            <div
              key={z}
              className={`grid gap-2.5 rounded-lg border-[1.5px] p-3 ${
                down[z] ? "border-deny bg-deny-soft" : "border-line bg-bg"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <b className="font-display">
                  {REGION}
                  {z}
                </b>
                <Chip tone={down[z] ? "deny" : "allow"}>
                  {down[z] ? "outage" : "healthy"}
                </Chip>
              </div>
              <label className="flex items-center gap-2 text-[15px]">
                <input
                  type="checkbox"
                  id={`az-server-${z}`}
                  className="size-[18px]"
                  checked={servers[z]}
                  onChange={() => setServers({ ...servers, [z]: !servers[z] })}
                />
                Run a server here
              </label>
              <button
                type="button"
                className="btn justify-self-start"
                onClick={() => setDown({ ...down, [z]: !down[z] })}
              >
                {down[z] ? "Restore power" : "Cut the power"}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <b
          data-testid="az-status"
          className={`font-display text-[26px] font-extrabold ${up ? "text-allow" : "text-deny"}`}
        >
          {up ? "Your site is up" : "Your site is down"}
        </b>
        <span className="text-mute">
          {up
            ? `Served from ${serving.map((z) => REGION + z).join(" and ")}.`
            : placed === 0
              ? "No server is running anywhere."
              : "Every zone that holds a server is dark."}
        </span>
      </div>
      <Note>
        {placed < 2
          ? "Challenge: cut the power to the zone your only server is in. Then add a second server in another zone and try again."
          : "With servers in two or more zones, losing one zone is a non-event. This is why almost every AWS design uses at least two."}
      </Note>
    </>
  );
}
