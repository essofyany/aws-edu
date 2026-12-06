"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import { type Situation, whoAnswers } from "../lib/cache";

const DAY = 86_400;
const BASE: Situation = {
  viaCloudFront: true,
  bucketPrivate: true,
  cacheable: true,
  cachedHere: true,
  age: 60,
  ttl: DAY,
};

const SCENARIOS: Record<
  string,
  { label: string; situation: Situation; why: string }
> = {
  second: {
    label: "a second visitor in Casablanca asks for /logo.png",
    situation: BASE,
    why: "The edge location near Casablanca kept a copy from the first visitor. It answers by itself in a few milliseconds. Your bucket never hears about this request.",
  },
  first: {
    label: "the first visitor in Casablanca asks for /logo.png",
    situation: { ...BASE, cachedHere: false },
    why: "Nothing is cached yet, so the edge fetches the file from your origin, passes it on, and keeps a copy for everyone after.",
  },
  far: {
    label: "a visitor in Sydney asks for it for the first time",
    situation: { ...BASE, cachedHere: false },
    why: "Every edge location has its own cache. Casablanca's copy does not help Sydney, so Sydney's edge fetches its own, once.",
  },
  stale: {
    label: "the logo changed an hour ago and the TTL is one day",
    situation: { ...BASE, age: 3600 },
    why: "The edge answers, with the old logo. Its copy is still within its time to live, so it has no reason to ask the origin. This is the trade you make for speed.",
  },
  api: {
    label: "anyone asks for /api/orders",
    situation: { ...BASE, cacheable: false },
    why: "This path is set not to cache, so every request travels to your API. CloudFront still helps: the visitor connects to a nearby edge, which reuses fast connections to your origin.",
  },
  direct: {
    label: "someone uses the S3 bucket's own address",
    situation: { ...BASE, viaCloudFront: false },
    why: "The bucket is private and accepts requests only from your distribution. Going around CloudFront gets a 403, so every visitor passes through the cache and your rules.",
  },
};

const STAMPS = { edge: "Edge", origin: "Origin", blocked: "Blocked" } as const;

export function HeroEdge() {
  const [id, setId] = useState("second");
  const { situation, why } = SCENARIOS[id];
  const answer = whoAnswers(situation);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        Who answers when{" "}
        <select
          id="hero-scenario"
          aria-label="The request"
          className="max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {Object.entries(SCENARIOS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
        ?
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={id}
          allowed={answer === "edge"}
          labels={[STAMPS[answer], STAMPS[answer]]}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {why}
      </p>
    </div>
  );
}
