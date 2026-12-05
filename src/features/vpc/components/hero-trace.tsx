"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { NODES } from "../data/network";
import { trace } from "../lib/packet-trace";
import { useVpcStore } from "../store/vpc-store";
import { type Journey, JourneySelect } from "./journey-select";

export const REACH_LABELS = ["Reaches", "Blocked"] as const;

export function HeroTrace() {
  const network = useVpcStore((s) => s.network);
  const [journey, setJourney] = useState<Journey>({
    from: "internet",
    to: "db",
  });
  const result = trace(network, journey.from, journey.to);
  const lastHop = result.hops.at(-1);

  return (
    <div className="grid items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        <JourneySelect
          idPrefix="hero"
          journey={journey}
          onChange={setJourney}
          selectClass="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
        />
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${journey.from}-${journey.to}-${result.reached}`}
          allowed={result.reached}
          labels={REACH_LABELS}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        From <code>{NODES[journey.from].address}</code> to{" "}
        <code>{NODES[journey.to].address}</code>.{" "}
        {result.reached ? (
          <>
            <b className="text-ink">All {result.hops.length} checks pass.</b>{" "}
            {lastHop?.detail}
          </>
        ) : (
          <>
            <b className="text-ink">Stopped at check {result.hops.length}:</b>{" "}
            {lastHop?.question} {lastHop?.detail}
          </>
        )}{" "}
        Chapter 08 shows every check.
      </p>
    </div>
  );
}
