import type { Hop } from "../lib/packet-trace";

const DOT =
  "grid size-[34px] place-items-center rounded-full border-2 font-mono text-[13px] font-semibold";

/** The checks a packet went through, in order, ending at the first failure. */
export function HopList({ hops }: { hops: readonly Hop[] }) {
  return (
    <ol className="grid">
      {hops.map((hop, i) => (
        <li
          key={hop.id}
          data-ok={hop.ok}
          className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-2.5"
        >
          <span
            className={`${DOT} ${
              hop.ok
                ? "border-allow bg-allow-soft text-allow"
                : "border-deny bg-deny-soft text-deny"
            }`}
          >
            {i + 1}
          </span>
          <div>
            <h4 className="mt-1 mb-0.5 text-[16.5px] font-bold">
              {hop.question}
            </h4>
            <p className="text-[14.5px] text-mute">{hop.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
