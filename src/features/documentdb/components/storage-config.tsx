"use client";

import { useState } from "react";
import {
  cheaperStorage,
  IO_BREAK_EVEN_PERCENT,
  relativeBill,
} from "../lib/planning";

export function StorageConfig() {
  const [share, setShare] = useState(10);
  const bill = relativeBill(share);
  const best = cheaperStorage(share);
  const widest = Math.max(bill.standard, bill.ioOptimized);
  const rows = [
    {
      id: "standard",
      name: "Standard",
      note: "pay for each read and write",
      value: bill.standard,
    },
    {
      id: "io-optimized",
      name: "I/O-Optimized",
      note: "no charge per I/O",
      value: bill.ioOptimized,
    },
  ] as const;

  return (
    <>
      <label
        htmlFor="storage-share"
        className="flex flex-wrap items-center gap-3 text-[15px]"
      >
        <span>
          I/O is <b data-testid="storage-share">{share}%</b> of the bill on
          Standard
        </span>
        <input
          id="storage-share"
          type="range"
          min={0}
          max={60}
          step={5}
          value={share}
          aria-label="Share of the bill that is I/O"
          className="min-w-[160px] flex-1"
          onChange={(e) => setShare(Number(e.target.value))}
        />
      </label>
      <div className="grid gap-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[120px_minmax(0,1fr)_40px] items-center gap-3 text-[15px]"
          >
            <span>
              <b>{row.name}</b>
              <small className="block text-[12.5px] text-mute">
                {row.note}
              </small>
            </span>
            <div className="h-6 overflow-hidden rounded bg-code">
              <i
                className={`block h-full motion-safe:transition-all motion-safe:duration-200 ${row.id === best ? "bg-accent" : "bg-line"}`}
                style={{ width: `${(row.value / widest) * 100}%` }}
              />
            </div>
            <b className="text-right tabular-nums">{row.value}</b>
          </div>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="storage-best">
          {best === "standard"
            ? "Standard is the cheaper choice."
            : "I/O-Optimized is the cheaper choice."}
        </b>{" "}
        <span className="text-mute">
          AWS's rule of thumb: switch when I/O passes {IO_BREAK_EVEN_PERCENT}%
          of what the cluster costs. The bars are relative, with today's
          Standard bill as 100, and only illustrate that break-even.
        </span>
      </p>
    </>
  );
}
