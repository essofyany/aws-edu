"use client";

import { useState } from "react";
import {
  type GroupField,
  type Level,
  type LogLine,
  runQuery,
  toInsightsQuery,
} from "../lib/logs";

const LINES: readonly LogLine[] = [
  {
    time: "10:11:02",
    level: "INFO",
    route: "/orders",
    status: 200,
    ms: 41,
    message: "order listed",
  },
  {
    time: "10:11:05",
    level: "INFO",
    route: "/login",
    status: 200,
    ms: 88,
    message: "user signed in",
  },
  {
    time: "10:11:09",
    level: "ERROR",
    route: "/export",
    status: 500,
    ms: 2950,
    message: "JavaScript heap out of memory",
  },
  {
    time: "10:11:14",
    level: "INFO",
    route: "/orders",
    status: 201,
    ms: 63,
    message: "order created",
  },
  {
    time: "10:11:20",
    level: "WARN",
    route: "/orders",
    status: 200,
    ms: 812,
    message: "slow query on orders collection",
  },
  {
    time: "10:11:31",
    level: "ERROR",
    route: "/export",
    status: 500,
    ms: 3010,
    message: "JavaScript heap out of memory",
  },
  {
    time: "10:11:33",
    level: "INFO",
    route: "/login",
    status: 401,
    ms: 35,
    message: "wrong password",
  },
  {
    time: "10:11:47",
    level: "ERROR",
    route: "/export",
    status: 500,
    ms: 2890,
    message: "JavaScript heap out of memory",
  },
  {
    time: "10:11:52",
    level: "INFO",
    route: "/orders",
    status: 200,
    ms: 44,
    message: "order listed",
  },
  {
    time: "10:12:03",
    level: "ERROR",
    route: "/orders",
    status: 502,
    ms: 12,
    message: "connection reset by peer",
  },
  {
    time: "10:12:10",
    level: "ERROR",
    route: "/export",
    status: 500,
    ms: 2975,
    message: "JavaScript heap out of memory",
  },
  {
    time: "10:12:18",
    level: "INFO",
    route: "/login",
    status: 200,
    ms: 90,
    message: "user signed in",
  },
];

const SELECT = "rounded border border-line bg-bg px-2 py-1";
const LEVEL_TONE: Record<Level, string> = {
  INFO: "text-mute",
  WARN: "text-ink",
  ERROR: "text-deny",
};

export function LogExplorer() {
  const [level, setLevel] = useState<Level | "">("");
  const [contains, setContains] = useState("");
  const [groupBy, setGroupBy] = useState<GroupField | "">("");

  const query = {
    level: level || undefined,
    contains: contains || undefined,
    groupBy: groupBy || undefined,
  };
  const result = runQuery(LINES, query);
  const biggest = result.groups?.[0]?.[1] ?? 1;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-[15px]">
        <label htmlFor="log-level" className="flex items-center gap-2">
          Level
          <select
            id="log-level"
            className={SELECT}
            value={level}
            onChange={(e) => setLevel(e.target.value as Level | "")}
          >
            <option value="">any</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
          </select>
        </label>
        <label htmlFor="log-contains" className="flex items-center gap-2">
          Message contains
          <input
            id="log-contains"
            type="text"
            value={contains}
            spellCheck={false}
            autoComplete="off"
            placeholder="memory"
            className="w-36 rounded border border-line bg-bg px-2 py-1 font-mono"
            onChange={(e) => setContains(e.target.value)}
          />
        </label>
        <label htmlFor="log-group" className="flex items-center gap-2">
          Count by
          <select
            id="log-group"
            className={SELECT}
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as GroupField | "")}
          >
            <option value="">nothing (show lines)</option>
            <option value="route">route</option>
            <option value="level">level</option>
            <option value="status">status</option>
          </select>
        </label>
      </div>
      <div>
        <div className="mb-1 font-mono text-xs font-semibold text-mute uppercase">
          The same question in Logs Insights
        </div>
        <pre data-testid="log-query" className="text-[13px]">
          {toInsightsQuery(query)}
        </pre>
      </div>
      <div aria-live="polite">
        <div className="mb-1 font-mono text-xs font-semibold text-mute uppercase">
          <span data-testid="log-count">{result.rows.length}</span> of{" "}
          {LINES.length} lines match
        </div>
        {result.groups ? (
          <div className="grid gap-1.5" data-testid="log-groups">
            {result.groups.map(([key, count]) => (
              <div
                key={key}
                className="grid grid-cols-[90px_minmax(0,1fr)_28px] items-center gap-2.5 font-mono text-[13.5px]"
              >
                <span>{key}</span>
                <div className="h-4 overflow-hidden rounded bg-code">
                  <i
                    className="block h-full bg-accent"
                    style={{ width: `${(count / biggest) * 100}%` }}
                  />
                </div>
                <b className="text-right tabular-nums">{count}</b>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-h-56 overflow-auto rounded-lg border border-line bg-code p-2">
            {result.rows.length === 0 && (
              <p className="p-1 text-sm text-mute">No line matches.</p>
            )}
            {result.rows.map((line) => (
              <div
                key={line.time}
                className="font-mono text-[12.5px] leading-[1.7] whitespace-nowrap"
              >
                <span className="text-mute">{line.time}</span>{" "}
                <b className={LEVEL_TONE[line.level]}>{line.level.padEnd(5)}</b>{" "}
                {line.route} {line.status} {line.ms}ms {line.message}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
