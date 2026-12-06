"use client";

import { useState } from "react";
import { Chip, Stamp } from "@/components/ui";
import { type ReleaseSetup, release } from "../lib/release";

const SELECT = "max-w-full rounded border border-line bg-bg px-2 py-1";

export function ReleaseSim() {
  const [setup, setSetup] = useState<ReleaseSetup>({
    hashedAssets: false,
    htmlFresh: false,
    invalidate: "nothing",
  });
  const set = (patch: Partial<ReleaseSetup>) =>
    setSetup({ ...setup, ...patch });
  const result = release(setup);

  const script = (version: "old" | "new") =>
    setup.hashedAssets
      ? version === "new"
        ? "app.9d2e71.js"
        : "app.3f9a1c.js"
      : "app.js";
  const label = result.broken
    ? "The site is broken"
    : result.html === "new"
      ? "Visitors get the new version"
      : "Visitors still get the old version";
  const why = result.broken
    ? "The new page arrived, and it loads app.js, which every edge still holds in its old form for a year. New HTML with old JavaScript: buttons that do nothing, errors in the console."
    : result.html === "old"
      ? "The edge's copy of index.html is still fresh, so it keeps serving the old page, which loads the old script. Consistent, only late. It changes over when the copy expires."
      : setup.hashedAssets
        ? "The new page names a new file, which has never been cached, so it is fetched fresh. Old and new can never be mixed, and nothing needed clearing except the page."
        : "It works because you cleared every path at every edge. It is a recovery, not a method: it is slow, and it does nothing about copies in visitors' browsers.";

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 text-[15px]">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <legend className="sr-only">How assets are named</legend>
          <span className="font-semibold">The build names its script:</span>
          {[false, true].map((value) => (
            <label key={String(value)} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="release-names"
                id={`release-names-${value ? "hashed" : "fixed"}`}
                checked={setup.hashedAssets === value}
                onChange={() => set({ hashedAssets: value })}
              />
              <code>{value ? "app.9d2e71.js" : "app.js"}</code>
              {value ? "(a hash of its content)" : "(always the same)"}
            </label>
          ))}
        </fieldset>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            id="release-fresh"
            className="size-[18px]"
            checked={setup.htmlFresh}
            onChange={() => set({ htmlFresh: !setup.htmlFresh })}
          />
          The edge&apos;s copy of index.html has not expired yet
        </label>
        <label
          htmlFor="release-invalidate"
          className="flex flex-wrap items-center gap-2"
        >
          After uploading, I invalidate
          <select
            id="release-invalidate"
            className={SELECT}
            value={setup.invalidate}
            onChange={(e) =>
              set({ invalidate: e.target.value as ReleaseSetup["invalidate"] })
            }
          >
            <option value="nothing">nothing</option>
            <option value="html">/index.html</option>
            <option value="everything">everything (/*)</option>
          </select>
        </label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { file: "index.html", version: result.html },
          { file: script(result.assets), version: result.assets },
        ].map((row) => (
          <div
            key={row.file}
            className="flex items-center justify-between gap-3 rounded-lg bg-code px-3 py-2"
          >
            <code className="border-0 bg-transparent p-0">{row.file}</code>
            <Chip tone={row.version === "new" ? "allow" : "neutral"}>
              {row.version} version
            </Chip>
          </div>
        ))}
      </div>
      <div
        className="flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5"
        aria-live="polite"
      >
        <Stamp
          key={label}
          small
          allowed={!result.broken && result.html === "new"}
          labels={["Released", result.broken ? "Broken" : "Not yet"]}
          testId="release-stamp"
        />
        <p className="min-w-[200px] flex-1 text-[15.5px]">
          <b data-testid="release-result">{label}.</b>{" "}
          <span className="text-mute">{why}</span>
        </p>
      </div>
    </>
  );
}
