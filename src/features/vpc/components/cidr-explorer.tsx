"use client";

import { useState } from "react";
import { cidrInfo } from "../lib/cidr";

const BITS = Array.from({ length: 32 }, (_, i) => i);
const fmt = new Intl.NumberFormat("en-US");

export function CidrExplorer() {
  const [prefix, setPrefix] = useState(16);
  const info = cidrInfo(`10.0.0.0/${prefix}`);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <code
          data-testid="cidr-value"
          className="px-2 py-1 text-[22px] font-semibold"
        >
          10.0.0.0/{prefix}
        </code>
        <label
          htmlFor="cidr-prefix"
          className="flex flex-1 items-center gap-3 text-[15px]"
        >
          <span className="whitespace-nowrap text-mute">/16 big</span>
          <input
            id="cidr-prefix"
            type="range"
            min={16}
            max={28}
            value={prefix}
            aria-label="Prefix length"
            className="min-w-[140px] flex-1"
            onChange={(e) => setPrefix(Number(e.target.value))}
          />
          <span className="whitespace-nowrap text-mute">/28 tiny</span>
        </label>
      </div>
      <div>
        <div className="flex flex-wrap gap-x-2 gap-y-1" aria-hidden="true">
          {[0, 1, 2, 3].map((octet) => (
            <div key={octet} className="flex gap-[3px]">
              {BITS.slice(octet * 8, octet * 8 + 8).map((bit) => (
                <i
                  key={bit}
                  className={`h-6 w-[clamp(7px,1.6vw,16px)] rounded-[3px] ${
                    bit < prefix ? "bg-accent" : "border border-line bg-code"
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-mute">
          An address is 32 bits. The first{" "}
          <b className="text-accent">{prefix} are fixed</b> (the network). The
          other {32 - prefix} are free, and each free bit doubles the number of
          addresses.
        </p>
      </div>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        {(
          [
            ["Addresses", fmt.format(info.total)],
            ["Usable in AWS", fmt.format(info.awsUsable)],
            ["First", info.first],
            ["Last", info.last],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-bg p-3">
            <dt className="font-mono text-xs font-semibold text-mute uppercase">
              {label}
            </dt>
            <dd className="font-display text-[22px] font-bold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
