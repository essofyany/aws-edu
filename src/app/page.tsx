import Link from "next/link";
import { SERVICES } from "@/content/services";

export default function HomePage() {
  return (
    <main className="mx-auto grid max-w-[980px] gap-10 px-[clamp(16px,4vw,56px)] py-14">
      <header className="grid gap-5">
        <span className="font-mono text-[13px] font-medium text-accent">
          AWS field guide
        </span>
        <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
          Learn AWS by <span className="text-accent">poking</span> at it.
        </h1>
        <p className="text-[19px] text-mute">
          One service at a time. Short chapters, plain words, and something to
          click in every one.
        </p>
      </header>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
        {SERVICES.map((s, i) => {
          const card = (
            <>
              <span className="font-mono text-xs font-medium text-mute">
                {String(i + 1).padStart(2, "0")} ·{" "}
                {s.ready ? "ready" : "planned"}
              </span>
              <b className="font-display text-[28px] leading-none font-extrabold">
                {s.name}
              </b>
              <span className="text-sm text-mute">{s.fullName}</span>
              <span className="text-[15px]">{s.blurb}</span>
            </>
          );
          return (
            <li key={s.slug}>
              {s.ready ? (
                <Link
                  href={`/${s.slug}`}
                  className="grid h-full gap-1.5 rounded-[10px] border-[1.5px] border-ink bg-panel p-5 shadow-[5px_5px_0_var(--ink)] motion-safe:transition-transform hover:-translate-y-0.5"
                >
                  {card}
                </Link>
              ) : (
                <div className="grid h-full gap-1.5 rounded-[10px] border border-dashed border-line p-5 opacity-70">
                  {card}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
