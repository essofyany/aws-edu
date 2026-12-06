"use client";

import { useState } from "react";
import { Chip, Stamp } from "@/components/ui";
import { canConnect, NET_NODES, type NetNode } from "../lib/network";

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";
const SOURCES = NET_NODES.filter(
  (n) => !["aws", "court", "mail", "documentdb"].includes(n.id),
);
const TARGETS = NET_NODES.filter((n) => n.id !== "internet");

export function NetworkChecker() {
  const [from, setFrom] = useState<NetNode>("portal");
  const [to, setTo] = useState<NetNode>("documentdb");
  const result = canConnect(from, to);

  return (
    <>
      <div className="grid gap-2.5 text-[15px] sm:grid-cols-2">
        <label htmlFor="net-from" className="flex flex-wrap items-center gap-2">
          Can
          <select
            id="net-from"
            className={SELECT}
            value={from}
            onChange={(e) => setFrom(e.target.value as NetNode)}
          >
            {SOURCES.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="net-to" className="flex flex-wrap items-center gap-2">
          connect to
          <select
            id="net-to"
            className={SELECT}
            value={to}
            onChange={(e) => setTo(e.target.value as NetNode)}
          >
            {TARGETS.filter((n) => n.id !== from).map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5"
        aria-live="polite"
      >
        <Stamp
          key={`${from}${to}`}
          small
          allowed={result.allowed}
          labels={["Allowed", "Blocked"]}
          testId="net-stamp"
        />
        <div className="grid min-w-[200px] flex-1 gap-1.5">
          <p className="text-[15.5px] text-mute">{result.why}</p>
          {result.port && (
            <span className="justify-self-start">
              <Chip>port {result.port}</Chip>
            </span>
          )}
        </div>
      </div>
    </>
  );
}
