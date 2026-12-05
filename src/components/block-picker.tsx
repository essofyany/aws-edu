"use client";

import { useState } from "react";

export interface Block {
  name: string;
  tag: string;
  what: string;
  like: string;
}

/** A row of concept cards; picking one shows its meaning and a comparison. */
export function BlockPicker({
  blocks,
  initial = 0,
}: {
  blocks: readonly Block[];
  initial?: number;
}) {
  const [selected, setSelected] = useState(initial);
  const block = blocks[selected];
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
        {blocks.map((b, i) => (
          <button
            key={b.name}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className="choice grid gap-1 rounded-lg p-3 text-left"
          >
            <b className="font-display text-lg">{b.name}</b>
            <span className="text-[13.5px] text-mute">{b.tag}</span>
          </button>
        ))}
      </div>
      <div className="grid min-h-[5.5em] content-start gap-2">
        <p>{block.what}</p>
        <p className="text-mute">
          <b>Everyday comparison:</b> {block.like}
        </p>
      </div>
    </>
  );
}
