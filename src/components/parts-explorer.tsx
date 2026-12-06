"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";

export interface Part {
  text: string;
  /** Separator printed before this part, such as ":" or "/". */
  before?: string;
  explain: string;
}

export interface PartsExample {
  label: string;
  parts: readonly Part[];
}

/** A name or address split into clickable segments, each with its meaning. */
export function PartsExplorer(props: {
  id: string;
  examples: readonly PartsExample[];
  initialPart?: number;
}) {
  const { examples, id } = props;
  const [example, setExample] = useState(0);
  const [part, setPart] = useState(props.initialPart ?? 0);
  const { parts } = examples[example];
  const active = Math.min(part, parts.length - 1);

  return (
    <>
      {examples.length > 1 && (
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor={`${id}-example`}>Example:</label>
          <select
            id={`${id}-example`}
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={example}
            onChange={(e) => setExample(Number(e.target.value))}
          >
            {examples.map((ex, i) => (
              <option key={ex.label} value={i}>
                {ex.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="overflow-x-auto">
        <div className="flex flex-wrap gap-y-1 font-mono text-[clamp(13px,1.9vw,17px)] font-medium">
          {parts.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: segments are positional
            <span key={i} className="flex">
              {p.before && (
                <span className="self-center px-px text-mute">{p.before}</span>
              )}
              <button
                type="button"
                aria-pressed={i === active}
                aria-label={p.text || "empty field"}
                onClick={() => setPart(i)}
                className={`min-w-6 cursor-pointer rounded-t-[5px] border-b-[3px] px-1.5 py-2 ${
                  i === active
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-code"
                }`}
              >
                {p.text || "\u00a0"}
              </button>
            </span>
          ))}
        </div>
      </div>
      <p className="min-h-[3.2em]" aria-live="polite">
        <Rich text={parts[active].explain} />
      </p>
    </>
  );
}
