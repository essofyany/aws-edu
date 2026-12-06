import { Fragment, type ReactNode } from "react";

export function Chapter(props: {
  id: string;
  no: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={props.id}
      className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[18px] border-t border-line pt-14 pb-2"
    >
      <span className="font-mono text-[13px] font-medium text-accent">
        {props.no}
      </span>
      <h2 className="text-[clamp(30px,4vw,44px)] font-extrabold tracking-[-0.025em]">
        {props.title}
      </h2>
      {props.children}
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mt-2.5 text-[21px] font-bold">{children}</h3>;
}

/** Bordered workbench that holds one interactive exercise. */
export function Bench({
  tag,
  children,
}: {
  tag?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 rounded-[10px] border border-line bg-panel p-5">
      {tag && (
        <span className="font-mono text-xs font-semibold tracking-[0.06em] text-accent uppercase">
          Try it · {tag}
        </span>
      )}
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-4 border-accent py-1 pl-3.5 text-[15.5px] text-mute">
      {children}
    </p>
  );
}

const CHIP_TONES = {
  neutral: "border-line bg-code",
  allow: "border-transparent bg-allow-soft text-allow",
  deny: "border-transparent bg-deny-soft text-deny",
} as const;

export function Chip(props: {
  tone?: keyof typeof CHIP_TONES;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[12.5px] font-medium ${CHIP_TONES[props.tone ?? "neutral"]}`}
    >
      {props.children}
    </span>
  );
}

/** Give it a changing `key` to replay the stamp animation. */
export function Stamp(props: {
  allowed: boolean;
  small?: boolean;
  testId?: string;
  /** [positive, negative] wording; defaults to Allow / Deny. */
  labels?: readonly [string, string];
}) {
  const [yes, no] = props.labels ?? ["Allow", "Deny"];
  const tone = props.allowed
    ? "bg-allow-soft text-allow"
    : "bg-deny-soft text-deny";
  const size = props.small
    ? "px-3.5 py-2 text-[22px]"
    : "px-[18px] py-3 text-3xl";
  return (
    <div
      data-testid={props.testId}
      className={`-rotate-6 motion-safe:animate-stamp rounded-lg border-4 border-current font-display leading-none font-extrabold tracking-[0.08em] uppercase ${size} ${tone}`}
    >
      {props.allowed ? yes : no}
    </div>
  );
}

/** Renders `code` and **bold** inside plain content strings. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        const key = `${i}-${part}`;
        if (part.startsWith("`"))
          return <code key={key}>{part.slice(1, -1)}</code>;
        if (part.startsWith("**")) return <b key={key}>{part.slice(2, -2)}</b>;
        return <Fragment key={key}>{part}</Fragment>;
      })}
    </>
  );
}
