"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import {
  cacheKey,
  type KeyPolicy,
  replay,
  type ViewerRequest,
} from "../lib/cache";

const REQUESTS: readonly ViewerRequest[] = [
  { path: "/products", query: "page=1", language: "fr", cookie: "session=a81" },
  { path: "/products", query: "page=1", language: "en", cookie: "session=b72" },
  { path: "/products", query: "page=2", language: "fr", cookie: "session=c63" },
  {
    path: "/products",
    query: "page=1&utm=mail",
    language: "fr",
    cookie: "session=d54",
  },
  { path: "/products", query: "page=1", language: "fr", cookie: "session=e45" },
];

const QUERY: Record<KeyPolicy["query"], string> = {
  none: "no query strings",
  page: "only page",
  all: "all query strings",
};

export function CacheKeySim() {
  const [policy, setPolicy] = useState<KeyPolicy>({
    query: "all",
    language: false,
    cookie: false,
  });
  const result = replay(REQUESTS, policy);

  const seen = new Set<string>();
  const rows = REQUESTS.map((request) => {
    const key = cacheKey(request, policy);
    const hit = seen.has(key);
    seen.add(key);
    return { request, hit };
  });
  // The page number changes the response, so leaving it out serves the wrong page.
  const wrong = policy.query === "none";

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 text-[15px]">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          <legend className="sr-only">Query strings in the cache key</legend>
          <span className="font-semibold">
            The cache key includes the path, plus:
          </span>
          {(Object.keys(QUERY) as KeyPolicy["query"][]).map((value) => (
            <label key={value} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="key-query"
                id={`key-query-${value}`}
                checked={policy.query === value}
                onChange={() => setPolicy({ ...policy, query: value })}
              />
              {QUERY[value]}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="key-language"
              className="size-[18px]"
              checked={policy.language}
              onChange={() =>
                setPolicy({ ...policy, language: !policy.language })
              }
            />
            the Accept-Language header
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              id="key-cookie"
              className="size-[18px]"
              checked={policy.cookie}
              onChange={() => setPolicy({ ...policy, cookie: !policy.cookie })}
            />
            the session cookie
          </label>
        </div>
      </div>
      <ol className="grid gap-1.5">
        {rows.map(({ request, hit }, i) => (
          <li
            key={request.cookie}
            data-hit={hit}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-l-[5px] px-3 py-1.5 ${
              hit ? "border-allow bg-allow-soft" : "border-line bg-bg"
            }`}
          >
            <code className="border-0 bg-transparent p-0 text-[12.5px] [overflow-wrap:anywhere]">
              {i + 1}. GET {request.path}?{request.query} · {request.language} ·{" "}
              {request.cookie}
            </code>
            <Chip tone={hit ? "allow" : "neutral"}>{hit ? "hit" : "miss"}</Chip>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <b className="font-display text-[20px]">
          <span data-testid="key-hits">
            {result.hits} of {REQUESTS.length}
          </span>{" "}
          served from the edge
        </b>
        <Chip>
          copies stored: <span data-testid="key-entries">{result.entries}</span>
        </Chip>
        {wrong && (
          <Chip tone="deny">
            <span data-testid="key-wrong">wrong page served</span>
          </Chip>
        )}
      </div>
      <Note>
        {wrong
          ? "Everything hits, and request 3 gets page 1. The page number changes the response, so it must be in the key."
          : policy.cookie
            ? "Every visitor has a different cookie, so every request is a new key. Nothing is ever reused. This is the most common way to switch a cache off by accident."
            : "The rule: put in the key everything that changes the response, and nothing that does not. Here that is the page number. The tracking parameter and the visitor's cookie change nothing."}
      </Note>
    </>
  );
}
