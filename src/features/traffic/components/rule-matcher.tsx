"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { matchRule, type Rule } from "../lib/balancer";

const RULES: readonly Rule[] = [
  {
    priority: 10,
    host: "api.acme.example",
    path: "/orders/*",
    action: "Forward to the orders tasks",
  },
  {
    priority: 20,
    host: "api.acme.example",
    action: "Forward to the api tasks",
  },
  { priority: 30, path: "/admin/*", action: "Answer 403 Forbidden" },
];
const DEFAULT_ACTION = "Forward to the web tasks";

const HOSTS = [
  "api.acme.example",
  "www.acme.example",
  "shop.acme.example",
] as const;
const PATHS = ["/orders/42", "/users", "/admin/login", "/"] as const;

const TH =
  "border-b border-line px-2 py-1.5 text-left font-mono text-xs font-semibold text-mute uppercase";
const TD = "border-b border-line px-2 py-2 align-top";

export function RuleMatcher() {
  const [host, setHost] = useState<string>(HOSTS[0]);
  const [path, setPath] = useState("/admin/login");
  const matched = matchRule(RULES, { host, path });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15px]">
        <label htmlFor="rule-host">Request: https://</label>
        <select
          id="rule-host"
          className="rounded border border-line bg-bg px-2 py-1 font-mono"
          value={host}
          onChange={(e) => setHost(e.target.value)}
        >
          {HOSTS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <input
          id="rule-path"
          type="text"
          aria-label="Path"
          value={path}
          spellCheck={false}
          autoComplete="off"
          className="min-w-[140px] flex-1 rounded border border-line bg-bg px-2.5 py-1 font-mono"
          onChange={(e) => setPath(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {PATHS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={path === p}
            onClick={() => setPath(p)}
            className="choice rounded-full px-3 py-1 font-mono text-[13.5px]"
          >
            {p}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-[15px]">
          <thead>
            <tr>
              <th className={TH}>Priority</th>
              <th className={TH}>If the request has</th>
              <th className={TH}>Then</th>
            </tr>
          </thead>
          <tbody>
            {RULES.map((rule) => (
              <tr
                key={rule.priority}
                className={
                  rule === matched ? "bg-accent-soft font-semibold" : ""
                }
              >
                <td className={`${TD} font-mono`}>{rule.priority}</td>
                <td className={`${TD} font-mono text-[13.5px]`}>
                  {[
                    rule.host && `host ${rule.host}`,
                    rule.path && `path ${rule.path}`,
                  ]
                    .filter(Boolean)
                    .join(" and ")}
                </td>
                <td className={TD}>
                  {rule.action}{" "}
                  {rule === matched && <Chip tone="allow">match</Chip>}
                </td>
              </tr>
            ))}
            <tr className={matched ? "" : "bg-accent-soft font-semibold"}>
              <td className={`${TD} font-mono`}>last</td>
              <td className={`${TD} text-mute`}>
                anything else (the default action)
              </td>
              <td className={TD}>
                {DEFAULT_ACTION} {!matched && <Chip tone="allow">match</Chip>}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="rule-result">
          {matched ? matched.action : DEFAULT_ACTION}.
        </b>{" "}
        <span className="text-mute">
          Rules are tried from the lowest priority number up, and the first one
          whose conditions all hold wins. Later rules are never looked at.
        </span>
      </p>
    </>
  );
}
