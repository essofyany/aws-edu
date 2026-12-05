"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export interface ChapterLink {
  id: string;
  title: string;
}

export function ChapterRail(props: {
  service: string;
  caption: string;
  chapters: ChapterLink[];
}) {
  const { chapters } = props;
  const [active, setActive] = useState(chapters[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      // Fires when a chapter crosses a band near the top of the viewport.
      { rootMargin: "-20% 0px -70% 0px" },
    );
    for (const c of chapters) {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [chapters]);

  return (
    <aside className="sticky top-0 min-w-0 z-10 flex items-center gap-4 self-start border-b border-line bg-bg px-4 py-2.5 md:h-screen md:flex-col md:items-stretch md:overflow-auto md:border-r md:border-b-0 md:px-[18px] md:py-7">
      <div>
        <Link
          href="/"
          className="font-mono text-xs text-mute hover:text-ink max-md:hidden"
        >
          ← All services
        </Link>
        <div className="font-display text-xl leading-none font-extrabold md:mt-3">
          {props.service}
        </div>
        <small className="mt-1.5 block font-mono text-xs text-mute max-md:hidden">
          {props.caption}
        </small>
      </div>
      <nav
        aria-label="Chapters"
        className="flex min-w-0 gap-0.5 overflow-x-auto md:flex-col"
      >
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            aria-current={active === c.id ? "true" : undefined}
            className={`flex items-baseline gap-2.5 rounded-md px-2.5 py-[7px] text-[15px] whitespace-nowrap ${
              active === c.id
                ? "bg-accent-soft font-semibold text-ink"
                : "text-mute hover:bg-panel hover:text-ink"
            }`}
          >
            <span className="font-mono text-xs font-medium">
              {String(i).padStart(2, "0")}
            </span>
            {c.title}
          </a>
        ))}
      </nav>
    </aside>
  );
}
