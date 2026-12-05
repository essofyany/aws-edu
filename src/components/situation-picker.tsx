"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";

export interface Situation {
  label: string;
  use: string;
  why: string;
}

/** "Which one fits my case?": pick a situation, get the recommended option. */
export function SituationPicker(props: {
  situations: readonly Situation[];
  initial?: number;
}) {
  const [selected, setSelected] = useState(props.initial ?? 0);
  const situation = props.situations[selected];
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {props.situations.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={`choice rounded-full px-3.5 py-1.5 text-[15px] ${i === selected ? "font-semibold" : ""}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div
        className="grid min-h-[5.5em] content-start gap-2"
        aria-live="polite"
      >
        <p>
          <b>Use: {situation.use}.</b>
        </p>
        <p>
          <Rich text={situation.why} />
        </p>
      </div>
    </>
  );
}
