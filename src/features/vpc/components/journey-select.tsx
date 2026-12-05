"use client";

import { NODE_IDS, NODES } from "../data/network";
import type { NodeId } from "../lib/packet-trace";

export interface Journey {
  from: NodeId;
  to: NodeId;
}

const other = (id: NodeId): NodeId =>
  NODE_IDS.find((n) => n !== id) ?? "internet";

/** "Can [X] reach [Y]?" with the two ends never allowed to be the same. */
export function JourneySelect(props: {
  idPrefix: string;
  journey: Journey;
  onChange: (journey: Journey) => void;
  selectClass: string;
}) {
  const { journey, onChange, idPrefix, selectClass } = props;
  return (
    <>
      Can{" "}
      <select
        id={`${idPrefix}-from`}
        aria-label="From"
        className={selectClass}
        value={journey.from}
        onChange={(e) => {
          const from = e.target.value as NodeId;
          onChange({
            from,
            to: from === journey.to ? other(from) : journey.to,
          });
        }}
      >
        {NODE_IDS.map((id) => (
          <option key={id} value={id}>
            {NODES[id].label}
          </option>
        ))}
      </select>{" "}
      reach{" "}
      <select
        id={`${idPrefix}-to`}
        aria-label="To"
        className={selectClass}
        value={journey.to}
        onChange={(e) => onChange({ ...journey, to: e.target.value as NodeId })}
      >
        {NODE_IDS.filter((id) => id !== journey.from).map((id) => (
          <option key={id} value={id}>
            {id === "internet" ? "the internet" : NODES[id].label}
          </option>
        ))}
      </select>
      ?
    </>
  );
}
