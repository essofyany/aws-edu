"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { REGION, SUBNETS, type SubnetKind, VPC_CIDR } from "../data/network";
import { cidrInfo } from "../lib/cidr";

const KIND_STYLE: Record<SubnetKind, string> = {
  public: "border-allow",
  private: "border-accent",
  isolated: "border-line",
};

const KIND_TEXT: Record<SubnetKind, string> = {
  public: "Public subnet",
  private: "Private subnet",
  isolated: "Isolated private subnet",
};

export function SubnetMap() {
  const [selected, setSelected] = useState("public-a");
  const subnet = SUBNETS.find((s) => s.id === selected) ?? SUBNETS[0];
  const info = cidrInfo(subnet.cidr);

  return (
    <>
      <div className="rounded-[10px] border border-dashed border-line p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-semibold text-mute uppercase">
          <span>Region {REGION}</span>
          <span>the internet ↑</span>
        </div>
        <div className="rounded-[10px] border-2 border-ink p-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <b className="font-display">
              VPC <code>{VPC_CIDR}</code>
            </b>
            <Chip tone="allow">internet gateway</Chip>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(["a", "b"] as const).map((az) => (
              <div
                key={az}
                className="grid content-start gap-2 rounded-lg bg-code p-2"
              >
                <div className="text-center font-mono text-xs font-semibold text-mute">
                  {REGION}
                  {az}
                </div>
                {SUBNETS.filter((s) => s.az === az).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === selected}
                    onClick={() => setSelected(s.id)}
                    className={`grid cursor-pointer gap-1 rounded-lg border-2 bg-panel p-2 text-left ${KIND_STYLE[s.kind]} ${
                      s.id === selected
                        ? "shadow-[3px_3px_0_var(--ink)]"
                        : "opacity-80"
                    }`}
                  >
                    <b className="font-display text-[15px]">{s.name}</b>
                    <span className="font-mono text-[12.5px] text-mute">
                      {s.cidr}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      {s.holds.map((h) => (
                        <Chip key={h}>{h}</Chip>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2" aria-live="polite">
        <div className="grid content-start gap-2">
          <h4 className="text-[19px] font-bold">
            {subnet.name}: {KIND_TEXT[subnet.kind]}
          </h4>
          <p className="text-[15.5px]">{subnet.why}</p>
          <p className="text-[15px] text-mute">
            Zone {REGION}
            {subnet.az}. Addresses {info.first} to {info.last}: {info.total} in
            total, {info.awsUsable} usable.
          </p>
        </div>
        <div>
          <div className="mb-1 font-mono text-xs font-semibold text-mute uppercase">
            Its route table
          </div>
          <table className="w-full border-collapse font-mono text-[13.5px]">
            <tbody>
              {subnet.routes.map(([destination, target]) => (
                <tr key={destination}>
                  <td className="border-b border-line py-1.5 pr-3">
                    {destination}
                  </td>
                  <td className="border-b border-line py-1.5">→ {target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
