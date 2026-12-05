"use client";

import { useState } from "react";
import { Chip, Note, Stamp } from "@/components/ui";
import {
  current,
  emptyObject,
  put,
  remove,
  type StoredObject,
  undelete,
} from "../lib/versioning";

const fresh = (versioning: boolean): StoredObject =>
  put(emptyObject(versioning));
const GET_LABELS = ["200 OK", "404"] as const;

export function VersionStack() {
  const [object, setObject] = useState<StoredObject>(() => fresh(false));
  const live = current(object);
  const topIsMarker = object.versions[0]?.kind === "delete-marker";

  return (
    <>
      <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
        <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
          Bucket versioning
        </legend>
        {[false, true].map((on) => (
          <label
            key={String(on)}
            className="flex items-center gap-1.5 text-[15px]"
          >
            <input
              type="radio"
              name="versioning"
              id={`versioning-${on ? "on" : "off"}`}
              checked={object.versioning === on}
              onChange={() => setObject(fresh(on))}
            />
            {on ? "On" : "Off"}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn"
          onClick={() => setObject(put(object))}
        >
          Upload report.pdf again
        </button>
        <button
          type="button"
          className="btn"
          disabled={object.versions.length === 0 || topIsMarker}
          onClick={() => setObject(remove(object))}
        >
          Delete report.pdf
        </button>
        {object.versioning && (
          <button
            type="button"
            className="btn"
            disabled={!topIsMarker}
            onClick={() => setObject(undelete(object))}
          >
            Remove the delete marker
          </button>
        )}
      </div>
      <div className="grid gap-[18px] md:grid-cols-2">
        <div>
          <div className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
            Stored under the key report.pdf
          </div>
          <ol className="grid gap-1.5" data-testid="version-list">
            {object.versions.length === 0 && (
              <li className="rounded-lg border border-dashed border-line px-3 py-2 text-[15px] text-mute">
                Nothing. The data is gone.
              </li>
            )}
            {object.versions.map((v, i) => (
              <li
                key={v.id}
                className={`flex flex-wrap items-center gap-2 rounded-lg border-[1.5px] px-3 py-2 text-[15px] ${
                  i === 0 ? "border-accent bg-accent-soft" : "border-line bg-bg"
                }`}
              >
                <b className="font-mono">{v.id}</b>
                {v.kind === "delete-marker" ? (
                  <Chip tone="deny">delete marker</Chip>
                ) : (
                  <Chip>upload {v.id.slice(1)}</Chip>
                )}
                {i === 0 && <span className="text-sm text-mute">newest</span>}
              </li>
            ))}
          </ol>
        </div>
        <div className="grid content-start gap-3">
          <div className="font-mono text-[12.5px] font-semibold text-mute uppercase">
            What a download returns
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Stamp
              key={object.versions.map((v) => v.id).join()}
              allowed={live !== null}
              labels={GET_LABELS}
              small
              testId="version-stamp"
            />
            <p
              className="flex-[1_1_180px] text-[15px] text-mute"
              aria-live="polite"
            >
              {live
                ? `report.pdf, version ${live.id}.`
                : topIsMarker
                  ? "Not found. The newest entry is a delete marker, but the older versions are still underneath."
                  : "Not found, and there is nothing to bring back."}
            </p>
          </div>
        </div>
      </div>
      <Note>
        {object.versioning
          ? "With versioning on, a delete only puts a marker on top of the pile. Remove the marker and the file is back. Every version is billed as stored data, so pair versioning with a lifecycle rule."
          : "With versioning off, an upload to the same key replaces the file and a delete is final. Switch versioning on and repeat the same clicks."}
      </Note>
    </>
  );
}
