"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { VPC_CIDR } from "../data/network";
import { matchRoute, type Route } from "../lib/cidr";

type DefaultTarget = "none" | "igw" | "nat";

const DEFAULTS: Record<
  DefaultTarget,
  { label: string; target?: string; verdict: string }
> = {
  none: {
    label: "No default route",
    verdict: "Isolated. Traffic can only stay inside the VPC.",
  },
  igw: {
    label: "0.0.0.0/0 → internet gateway",
    target: "igw-0a1b",
    verdict:
      "Public. Servers with a public IP can be reached from the internet.",
  },
  nat: {
    label: "0.0.0.0/0 → NAT gateway",
    target: "nat-0c2d",
    verdict:
      "Private. Servers can reach out, but nothing outside can reach in.",
  },
};

const DESTINATIONS = [
  { ip: "10.0.2.15", label: "another server in the VPC" },
  { ip: "142.250.1.1", label: "a website on the internet" },
  { ip: "10.1.4.20", label: "a server in a neighbouring VPC" },
] as const;

const RADIO = "flex items-center gap-1.5 text-[15px]";

export function RouteExplorer() {
  const [defaultTarget, setDefaultTarget] = useState<DefaultTarget>("igw");
  const [peering, setPeering] = useState(false);
  const [destination, setDestination] = useState<string>(DESTINATIONS[1].ip);

  const chosen = DEFAULTS[defaultTarget];
  const routes: Route[] = [
    { destination: VPC_CIDR, target: "local" },
    ...(peering
      ? [{ destination: "10.1.0.0/16", target: "pcx-77aa (peering)" }]
      : []),
    ...(chosen.target
      ? [{ destination: "0.0.0.0/0", target: chosen.target }]
      : []),
  ];
  const match = matchRoute(routes, destination);

  return (
    <div className="grid gap-[18px] md:grid-cols-2">
      <div className="grid content-start gap-3">
        <fieldset className="grid gap-1.5">
          <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
            Default route of this subnet
          </legend>
          {(Object.keys(DEFAULTS) as DefaultTarget[]).map((key) => (
            <label key={key} className={RADIO}>
              <input
                type="radio"
                name="route-default"
                id={`route-default-${key}`}
                checked={defaultTarget === key}
                onChange={() => setDefaultTarget(key)}
              />
              {DEFAULTS[key].label}
            </label>
          ))}
        </fieldset>
        <label className={RADIO}>
          <input
            type="checkbox"
            id="route-peering"
            checked={peering}
            onChange={() => setPeering(!peering)}
          />
          Add a route to a neighbouring VPC (10.1.0.0/16)
        </label>
        <div className="flex flex-wrap items-center gap-2 text-[15px]">
          <label htmlFor="route-destination">Send a packet to</label>
          <select
            id="route-destination"
            className="rounded border border-line bg-bg px-2 py-1"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            {DESTINATIONS.map((d) => (
              <option key={d.ip} value={d.ip}>
                {d.label} ({d.ip})
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <table className="w-full border-collapse font-mono text-[13.5px]">
          <thead>
            <tr className="text-left text-xs text-mute uppercase">
              <th className="border-b border-line py-1.5 pr-3 font-semibold">
                Destination
              </th>
              <th className="border-b border-line py-1.5 font-semibold">
                Target
              </th>
            </tr>
          </thead>
          <tbody>
            {routes.map((r) => (
              <tr
                key={r.destination}
                data-matched={r === match}
                className={r === match ? "bg-accent-soft font-semibold" : ""}
              >
                <td className="border-b border-line px-1.5 py-2">
                  {r.destination}
                </td>
                <td className="border-b border-line px-1.5 py-2">
                  {r.target} {r === match && <Chip tone="allow">match</Chip>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p
          data-testid="route-result"
          className="text-[15.5px]"
          aria-live="polite"
        >
          {match ? (
            <>
              <code>{destination}</code> fits <code>{match.destination}</code>,
              the most specific route that contains it. The packet goes to{" "}
              <b>{match.target}</b>.
            </>
          ) : (
            <>
              <b className="text-deny">No route contains {destination}.</b> The
              packet is dropped.
            </>
          )}
        </p>
        <Note>
          <b>This subnet is: </b>
          {chosen.verdict}
        </Note>
      </div>
    </div>
  );
}
