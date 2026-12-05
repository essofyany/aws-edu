"use client";

import { useState } from "react";
import {
  parseInstanceType,
  SIZES,
  type SizedFamily,
  sizeSpec,
} from "../lib/instance-type";

type Processor = "i" | "a" | "g";

const FAMILIES: Record<SizedFamily, { name: string; text: string }> = {
  t: {
    name: "Burstable",
    text: "Cheap, for small or spiky workloads. It saves up CPU credits while idle and spends them when busy.",
  },
  m: {
    name: "General purpose",
    text: "Balanced CPU and memory. The sensible default when you are unsure.",
  },
  c: {
    name: "Compute optimized",
    text: "More CPU for each GiB of memory. Batch jobs, video encoding, game servers.",
  },
  r: {
    name: "Memory optimized",
    text: "Lots of memory for each CPU. Databases and in-memory caches.",
  },
};

const PROCESSORS: Record<Processor, { name: string; text: string }> = {
  i: { name: "Intel", text: "Intel processor (x86). Runs everything." },
  a: {
    name: "AMD",
    text: "AMD processor (x86). Usually a little cheaper than Intel.",
  },
  g: {
    name: "Graviton",
    text: "AWS's own ARM processor. Often the best price for the performance, if your software runs on ARM.",
  },
};

// The burstable family is a generation behind and its Intel type has no letter.
function typeName(
  family: SizedFamily,
  processor: Processor,
  size: string,
): string {
  if (family === "t")
    return `${{ i: "t3", a: "t3a", g: "t4g" }[processor]}.${size}`;
  return `${family}7${processor}.${size}`;
}

const LEGEND =
  "mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase";
const LABEL = "flex items-center gap-1.5 text-[15px]";
const ROW =
  "grid grid-cols-[92px_minmax(0,1fr)] gap-3 border-b border-line py-2 text-[15px]";

export function TypeDecoder() {
  const [family, setFamily] = useState<SizedFamily>("m");
  const [processor, setProcessor] = useState<Processor>("g");
  const [size, setSize] = useState("large");

  const name = typeName(family, processor, size);
  const parsed = parseInstanceType(name);
  const spec = sizeSpec(family, size);

  return (
    <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="grid content-start gap-3">
        <fieldset className="grid gap-1.5">
          <legend className={LEGEND}>What is it for?</legend>
          {(Object.keys(FAMILIES) as SizedFamily[]).map((f) => (
            <label key={f} className={LABEL}>
              <input
                type="radio"
                name="type-family"
                id={`type-family-${f}`}
                checked={family === f}
                onChange={() => {
                  setFamily(f);
                  if (!SIZES[f].includes(size)) setSize("large");
                }}
              />
              {FAMILIES[f].name}
            </label>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap gap-x-3.5 gap-y-1.5">
          <legend className={LEGEND}>Processor</legend>
          {(Object.keys(PROCESSORS) as Processor[]).map((p) => (
            <label key={p} className={LABEL}>
              <input
                type="radio"
                name="type-processor"
                id={`type-processor-${p}`}
                checked={processor === p}
                onChange={() => setProcessor(p)}
              />
              {PROCESSORS[p].name}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap items-center gap-2 text-[15px]">
          <label htmlFor="type-size" className={`${LEGEND} mb-0`}>
            Size
          </label>
          <select
            id="type-size"
            className="rounded border border-line bg-bg px-2 py-1"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          >
            {SIZES[family].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div aria-live="polite">
        <code
          data-testid="type-name"
          className="inline-block px-3 py-1.5 text-[26px] font-semibold"
        >
          {name}
        </code>
        {parsed && spec && (
          <dl className="mt-3">
            <div className={ROW}>
              <dt className="font-mono font-semibold text-accent">
                {parsed.family}
              </dt>
              <dd>
                <b>Family: {FAMILIES[family].name.toLowerCase()}.</b>{" "}
                {FAMILIES[family].text}
              </dd>
            </div>
            <div className={ROW}>
              <dt className="font-mono font-semibold text-accent">
                {parsed.generation}
              </dt>
              <dd>
                <b>Generation.</b> A higher number is newer hardware, usually
                faster and cheaper for the same work.
              </dd>
            </div>
            <div className={ROW}>
              <dt className="font-mono font-semibold text-accent">
                {parsed.attributes.join("") || "(none)"}
              </dt>
              <dd>
                <b>Extra letters.</b> {PROCESSORS[processor].text}
                {parsed.attributes.length === 0 &&
                  " In this older generation, no letter means Intel."}
              </dd>
            </div>
            <div className={ROW}>
              <dt className="font-mono font-semibold text-accent">
                {parsed.size}
              </dt>
              <dd data-testid="type-spec">
                <b>Size.</b> {spec.vcpu} vCPU and {spec.memoryGiB} GiB of
                memory. Each step up roughly doubles both, and the price.
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
