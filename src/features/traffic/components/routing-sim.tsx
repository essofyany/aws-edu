"use client";

import { useState } from "react";
import {
  type Endpoint,
  type Policy,
  resolveRouting,
  type UserRegion,
} from "../lib/routing";

const POLICIES: Record<Policy, string> = {
  simple: "Simple",
  weighted: "Weighted",
  latency: "Latency",
  failover: "Failover",
  geolocation: "Geolocation",
};

const USERS: Record<UserRegion, string> = {
  europe: "Europe",
  "north-america": "North America",
  "south-america": "South America",
};

const ENDPOINTS: Record<Endpoint, { name: string; region: string }> = {
  ireland: { name: "Ireland", region: "eu-west-1" },
  virginia: { name: "Virginia", region: "us-east-1" },
};

const SELECT = "rounded border border-line bg-bg px-2 py-1";

export function RoutingSim() {
  const [policy, setPolicy] = useState<Policy>("failover");
  const [user, setUser] = useState<UserRegion>("europe");
  const [healthy, setHealthy] = useState<Record<Endpoint, boolean>>({
    ireland: true,
    virginia: true,
  });
  const [weight, setWeight] = useState(80);

  const answer = resolveRouting(policy, {
    user,
    healthy,
    irelandWeight: weight,
  });

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="routing-policy" className="flex items-center gap-2">
          Routing policy
          <select
            id="routing-policy"
            className={SELECT}
            value={policy}
            onChange={(e) => setPolicy(e.target.value as Policy)}
          >
            {(Object.keys(POLICIES) as Policy[]).map((p) => (
              <option key={p} value={p}>
                {POLICIES[p]}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="routing-user" className="flex items-center gap-2">
          The user is in
          <select
            id="routing-user"
            className={SELECT}
            value={user}
            onChange={(e) => setUser(e.target.value as UserRegion)}
          >
            {(Object.keys(USERS) as UserRegion[]).map((u) => (
              <option key={u} value={u}>
                {USERS[u]}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="routing-weight"
          className={`flex flex-1 flex-wrap items-center gap-3 ${policy === "weighted" ? "" : "opacity-40"}`}
        >
          <span>Ireland weight: {weight}</span>
          <input
            id="routing-weight"
            type="range"
            min={0}
            max={100}
            step={10}
            value={weight}
            disabled={policy !== "weighted"}
            aria-label="Weight of the Ireland record"
            className="min-w-[120px] flex-1"
            onChange={(e) => setWeight(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {(Object.keys(ENDPOINTS) as Endpoint[]).map((id) => (
          <div
            key={id}
            className={`grid gap-2 rounded-lg border-[1.5px] p-3 ${
              answer.shares[id] > 0
                ? "border-accent bg-accent-soft"
                : "border-line bg-bg"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <b className="font-display text-lg">
                {ENDPOINTS[id].name}{" "}
                <span className="font-mono text-xs font-medium text-mute">
                  {ENDPOINTS[id].region}
                </span>
              </b>
              <label className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  id={`routing-healthy-${id}`}
                  className="size-[18px]"
                  checked={healthy[id]}
                  onChange={() =>
                    setHealthy({ ...healthy, [id]: !healthy[id] })
                  }
                />
                healthy
              </label>
            </div>
            <div className="h-4 overflow-hidden rounded bg-code">
              <i
                className="block h-full bg-accent"
                style={{ width: `${answer.shares[id]}%` }}
              />
            </div>
            <span className="text-[15px]">
              <b
                data-testid={`share-${id}`}
                className="font-display text-xl tabular-nums"
              >
                {answer.shares[id]}%
              </b>{" "}
              of answers
            </span>
          </div>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        {answer.why}
      </p>
    </>
  );
}
