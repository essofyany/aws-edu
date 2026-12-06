"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { exposure, PLACE_IDS, type PlaceId } from "../lib/secrets";

const SAFE_LABELS = ["Safe", "Exposed"] as const;

export function HeroPlace() {
  const [place, setPlace] = useState<PlaceId>("env");
  const result = exposure(place);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        The database password is{" "}
        <select
          id="hero-place"
          aria-label="Where the password is kept"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={place}
          onChange={(e) => setPlace(e.target.value as PlaceId)}
        >
          {PLACE_IDS.map((id) => (
            <option key={id} value={id}>
              {exposure(id).label}
            </option>
          ))}
        </select>
        . Who can see it?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={place}
          allowed={result.safe}
          labels={SAFE_LABELS}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        <b className="text-ink" data-testid="hero-seen">
          {result.seenBy}
        </b>{" "}
        {result.why}
      </p>
    </div>
  );
}
