export interface Check {
  id: string;
  question: string;
  ok: boolean;
  detail: string;
}

const DOT =
  "grid size-[34px] place-items-center rounded-full border-2 font-mono text-[13px] font-semibold";

/** A chain of yes/no checks, in order, usually ending at the first failure. */
export function CheckList({ checks }: { checks: readonly Check[] }) {
  return (
    <ol className="grid">
      {checks.map((check, i) => (
        <li
          key={check.id}
          data-ok={check.ok}
          className="grid grid-cols-[34px_minmax(0,1fr)] gap-3 py-2.5"
        >
          <span
            className={`${DOT} ${
              check.ok
                ? "border-allow bg-allow-soft text-allow"
                : "border-deny bg-deny-soft text-deny"
            }`}
          >
            {i + 1}
          </span>
          <div>
            <h4 className="mt-1 mb-0.5 text-[16.5px] font-bold">
              {check.question}
            </h4>
            <p className="text-[14.5px] text-mute">{check.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
