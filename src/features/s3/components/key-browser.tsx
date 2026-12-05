"use client";

import { useState } from "react";
import { listObjects } from "../lib/listing";

const KEYS = [
  "index.html",
  "2025/q4/report.pdf",
  "2026/q1/data.csv",
  "2026/q1/report.pdf",
  "2026/q2/report.pdf",
  "logs/2026-12-01.log",
  "logs/2026-12-02.log",
] as const;

const HEADING =
  "mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase";
const ROW = "block w-full rounded px-2 py-1 text-left font-mono text-[13.5px]";

export function KeyBrowser() {
  const [prefix, setPrefix] = useState("");
  const listing = listObjects(KEYS, prefix);
  const crumbs = prefix.split("/").filter(Boolean);

  return (
    <div className="grid gap-[18px] md:grid-cols-2">
      <div>
        <div className={HEADING}>What S3 stores: seven flat keys</div>
        <ul className="rounded-lg border border-line bg-code p-2">
          {KEYS.map((key) => (
            <li
              key={key}
              className={`${ROW} ${key.startsWith(prefix) ? "" : "opacity-35"}`}
            >
              {prefix && key.startsWith(prefix) ? (
                <>
                  <b className="text-accent">{prefix}</b>
                  {key.slice(prefix.length)}
                </>
              ) : (
                key
              )}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className={HEADING}>What the console shows</div>
        <div className="rounded-lg border border-line bg-bg p-2">
          <div className="flex flex-wrap items-center gap-1 border-b border-line px-1 pb-2 font-mono text-[13.5px]">
            <button
              type="button"
              className="cursor-pointer underline"
              onClick={() => setPrefix("")}
            >
              acme-reports
            </button>
            {crumbs.map((crumb, i) => (
              <span key={crumb} className="flex items-center gap-1">
                <span className="text-mute">/</span>
                <button
                  type="button"
                  className="cursor-pointer underline"
                  onClick={() =>
                    setPrefix(`${crumbs.slice(0, i + 1).join("/")}/`)
                  }
                >
                  {crumb}
                </button>
              </span>
            ))}
          </div>
          <ul className="pt-1" data-testid="key-listing">
            {listing.folders.map((folder) => (
              <li key={folder}>
                <button
                  type="button"
                  className={`${ROW} cursor-pointer font-semibold hover:bg-accent-soft`}
                  onClick={() => setPrefix(folder)}
                >
                  ▸ {folder.slice(prefix.length)}
                </button>
              </li>
            ))}
            {listing.objects.map((key) => (
              <li key={key} className={ROW}>
                {key.slice(prefix.length)}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-2 text-sm text-mute" aria-live="polite">
          List request: prefix <code>{prefix || '""'}</code>, delimiter{" "}
          <code>/</code>. {listing.folders.length} folder
          {listing.folders.length === 1 ? "" : "s"} invented,{" "}
          {listing.objects.length} object
          {listing.objects.length === 1 ? "" : "s"} returned.
        </p>
      </div>
    </div>
  );
}
