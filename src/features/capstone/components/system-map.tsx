"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { linksOf, neighbors, PARTS, partById, ZONES } from "../lib/system";

export function SystemMap() {
  const [selected, setSelected] = useState("api");
  const part = partById(selected);
  const linked = neighbors(selected);
  const links = linksOf(selected);

  return (
    <>
      <div className="grid gap-2">
        {ZONES.map((zone) => (
          <div
            key={zone.id}
            className="grid gap-x-3 gap-y-1.5 rounded-lg bg-code p-2 sm:grid-cols-[minmax(0,132px)_minmax(0,1fr)] sm:items-center"
          >
            <span className="text-[13px]">
              <b className="font-display text-[14px]">{zone.title}</b>
              <span className="block text-mute">{zone.note}</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PARTS.filter((p) => p.zone === zone.id).map((p) => {
                const isSelected = p.id === selected;
                const isLinked = linked.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-part={p.id}
                    data-linked={isLinked}
                    aria-pressed={isSelected}
                    onClick={() => setSelected(p.id)}
                    className={`cursor-pointer rounded-md border-[1.5px] px-2.5 py-1.5 text-left text-[13.5px] font-semibold ${
                      isSelected
                        ? "border-accent bg-accent text-panel"
                        : isLinked
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-panel opacity-60"
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-mute">
        The selected part is filled. The parts it talks to directly are
        outlined. Everything else is dimmed.
      </p>
      <div
        className="grid gap-3 border-t border-dashed border-line pt-3.5"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 data-testid="map-name" className="text-[22px] font-bold">
            {part.name}
          </h3>
          <Chip>{part.aws}</Chip>
        </div>
        <p className="text-[15.5px]">{part.does}</p>
        <div className="grid gap-2.5 md:grid-cols-2">
          <div className="rounded-lg border border-l-[5px] border-allow bg-allow-soft px-3 py-2 text-[14.5px]">
            <b className="block font-display">Reliability</b>
            {part.reliability}
          </div>
          <div className="rounded-lg border border-l-[5px] border-accent bg-accent-soft px-3 py-2 text-[14.5px]">
            <b className="block font-display">Security</b>
            {part.security}
          </div>
        </div>
        <ul className="grid gap-1 text-[14.5px] sm:grid-cols-2">
          {links.map((link) => {
            const outgoing = link.from === selected;
            const other = partById(outgoing ? link.to : link.from);
            return (
              <li
                key={`${link.from}-${link.to}`}
                className="flex flex-wrap items-baseline gap-x-1.5"
              >
                <span className="font-mono text-[12.5px] text-mute">
                  {outgoing ? "to" : "from"}
                </span>
                <b>{other.name}</b>
                <span className="text-mute">· {link.via}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
