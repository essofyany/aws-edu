"use client";

import { useState } from "react";
import { FARGATE_CPU, memoryOptions } from "../lib/sizing";

const SELECT = "rounded border border-line bg-bg px-2 py-1";
const vcpu = (units: number) => units / 1024;

export function FargateSize() {
  const [cpu, setCpu] = useState<number>(512);
  const [memory, setMemory] = useState(1);
  const options = memoryOptions(cpu);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[15px]">
        <label htmlFor="fargate-cpu" className="flex items-center gap-2">
          CPU
          <select
            id="fargate-cpu"
            className={SELECT}
            value={cpu}
            onChange={(e) => {
              const next = Number(e.target.value);
              setCpu(next);
              // Keep the memory if the new CPU size still allows it.
              if (!memoryOptions(next).includes(memory))
                setMemory(memoryOptions(next)[0]);
            }}
          >
            {FARGATE_CPU.map((c) => (
              <option key={c} value={c}>
                {vcpu(c)} vCPU ({c} units)
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="fargate-memory" className="flex items-center gap-2">
          Memory
          <select
            id="fargate-memory"
            className={SELECT}
            value={memory}
            onChange={(e) => setMemory(Number(e.target.value))}
          >
            {options.map((m) => (
              <option key={m} value={m}>
                {m} GB
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <code
          data-testid="fargate-size"
          className="px-2 py-1 text-[17px] font-semibold"
        >
          "cpu": "{cpu}", "memory": "{memory * 1024}"
        </code>{" "}
        <span className="text-mute">
          With {vcpu(cpu)} vCPU, Fargate allows {options[0]} to {options.at(-1)}{" "}
          GB of memory ({options.length} choices). Any other pair is refused
          when you register the task definition.
        </span>
      </p>
    </>
  );
}
