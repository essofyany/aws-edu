"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Stamp } from "@/components/ui";
import { NODES } from "../data/network";
import { type NetworkConfig, trace } from "../lib/packet-trace";
import { useVpcStore } from "../store/vpc-store";
import { REACH_LABELS } from "./hero-trace";
import { type Journey, JourneySelect } from "./journey-select";

const SWITCHES: readonly {
  title: string;
  items: readonly (readonly [keyof NetworkConfig, string])[];
}[] = [
  {
    title: "Gateways",
    items: [
      ["igwAttached", "Internet gateway attached to the VPC"],
      ["natGateway", "NAT gateway running in the public subnet"],
    ],
  },
  {
    title: "Route tables",
    items: [
      ["publicRouteToIgw", "Public subnet: 0.0.0.0/0 → internet gateway"],
      ["privateRouteToNat", "Private subnets: 0.0.0.0/0 → NAT gateway"],
    ],
  },
  {
    title: "Addresses",
    items: [["webHasPublicIp", "Web server has a public IP"]],
  },
  {
    title: "Security groups",
    items: [
      ["webSgAllowsHttps", "Web server allows HTTPS from anywhere"],
      ["appSgAllowsWeb", "App server allows the web tier"],
      ["dbSgAllowsApp", "Database allows the app tier"],
    ],
  },
];

export function PacketTracer() {
  const network = useVpcStore((s) => s.network);
  const toggle = useVpcStore((s) => s.toggle);
  const reset = useVpcStore((s) => s.reset);
  const [journey, setJourney] = useState<Journey>({
    from: "app",
    to: "internet",
  });
  const result = trace(network, journey.from, journey.to);

  return (
    <>
      <div className="text-[17px] font-semibold">
        <JourneySelect
          idPrefix="tracer"
          journey={journey}
          onChange={setJourney}
          selectClass="max-w-full rounded border border-line bg-bg px-2 py-1 font-normal"
        />
      </div>
      <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-3">
          {SWITCHES.map((group) => (
            <fieldset key={group.title} className="grid gap-1.5">
              <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
                {group.title}
              </legend>
              {group.items.map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 rounded-lg border border-line bg-bg px-2.5 py-2 text-[14.5px]"
                >
                  <input
                    type="checkbox"
                    id={`net-${key}`}
                    className="size-[18px]"
                    checked={network[key]}
                    onChange={() => toggle(key)}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          ))}
          <button
            type="button"
            className="btn justify-self-start"
            onClick={reset}
          >
            Repair everything
          </button>
        </div>
        <div>
          <p className="font-mono text-[13.5px] text-mute">
            from {NODES[journey.from].address} → to {NODES[journey.to].address}
          </p>
          <CheckList checks={result.hops} />
          <div className="mt-1.5 flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5">
            <Stamp
              key={`${journey.from}-${journey.to}-${JSON.stringify(network)}`}
              allowed={result.reached}
              labels={REACH_LABELS}
              small
              testId="tracer-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              {result.reached
                ? `All ${result.hops.length} checks pass, so the packet arrives.`
                : `The packet is dropped at check ${result.hops.length}. Nothing after it is even looked at.`}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
