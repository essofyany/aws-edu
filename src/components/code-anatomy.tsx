"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";

export interface CodeLine {
  text: string;
  /** Lines sharing a field are explained together; lines without one are not clickable. */
  field?: string;
}

/** A code sample whose lines can be clicked for an explanation of that field. */
export function CodeAnatomy(props: {
  lines: readonly CodeLine[];
  explain: Readonly<Record<string, { title: string; text: string }>>;
  initial: string;
}) {
  const [field, setField] = useState(props.initial);
  const line =
    "block w-full px-3.5 text-left font-mono text-[13.5px] leading-[1.75] whitespace-pre";
  const active = props.explain[field];

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="overflow-x-auto rounded-lg border border-line bg-code py-2.5">
        {props.lines.map((l, i) =>
          l.field ? (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: static list of code lines
              key={i}
              type="button"
              aria-pressed={l.field === field}
              onClick={() => l.field && setField(l.field)}
              className={`${line} cursor-pointer hover:bg-accent-soft ${
                l.field === field
                  ? "bg-accent-soft font-semibold shadow-[inset_3px_0_0_var(--accent)]"
                  : ""
              }`}
            >
              {l.text}
            </button>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list of code lines
            <span key={i} className={line}>
              {l.text}
            </span>
          ),
        )}
      </div>
      <div
        className="grid content-start gap-2 text-[15.5px]"
        aria-live="polite"
      >
        <h4 className="text-[19px] font-bold">{active.title}</h4>
        <p>
          <Rich text={active.text} />
        </p>
      </div>
    </div>
  );
}
