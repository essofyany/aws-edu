"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { matchesPattern, type Pattern } from "../lib/match";

const EVENTS: readonly { label: string; event: Record<string, unknown> }[] = [
  {
    label: "An ECS task stopped",
    event: {
      source: "aws.ecs",
      "detail-type": "ECS Task State Change",
      detail: { group: "service:acme-api", lastStatus: "STOPPED" },
    },
  },
  {
    label: "An ECS task started",
    event: {
      source: "aws.ecs",
      "detail-type": "ECS Task State Change",
      detail: { group: "service:acme-api", lastStatus: "RUNNING" },
    },
  },
  {
    label: "An image was uploaded to S3",
    event: {
      source: "aws.s3",
      "detail-type": "Object Created",
      detail: {
        bucket: { name: "acme-uploads" },
        object: { key: "images/cat.png" },
      },
    },
  },
  {
    label: "A PDF was uploaded to S3",
    event: {
      source: "aws.s3",
      "detail-type": "Object Created",
      detail: {
        bucket: { name: "acme-uploads" },
        object: { key: "docs/terms.pdf" },
      },
    },
  },
  {
    label: "Your app placed a large order",
    event: {
      source: "acme.orders",
      "detail-type": "OrderPlaced",
      detail: { orderId: 1042, amount: 5000 },
    },
  },
];

const RULES: readonly { name: string; pattern: Pattern; target: string }[] = [
  {
    name: "alert-stopped-tasks",
    pattern: {
      source: ["aws.ecs"],
      "detail-type": ["ECS Task State Change"],
      detail: { lastStatus: ["STOPPED"] },
    },
    target: "SNS topic ops-alerts",
  },
  {
    name: "make-thumbnails",
    pattern: {
      source: ["aws.s3"],
      "detail-type": ["Object Created"],
      detail: {
        bucket: { name: ["acme-uploads"] },
        object: { key: [{ prefix: "images/" }] },
      },
    },
    target: "SQS queue thumbnails",
  },
  {
    name: "review-big-orders",
    pattern: {
      source: ["acme.orders"],
      detail: { amount: [{ numeric: [">", 1000] }] },
    },
    target: "SQS queue order-review",
  },
  {
    name: "log-all-acme-events",
    pattern: { source: [{ prefix: "acme." }] },
    target: "CloudWatch Logs group /acme/events",
  },
];

export function RuleMatcher() {
  const [selected, setSelected] = useState(0);
  const { event } = EVENTS[selected];
  const matched = RULES.filter((r) => matchesPattern(r.pattern, event));

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 text-[15px]">
        <label htmlFor="rule-event">An event arrives on the bus:</label>
        <select
          id="rule-event"
          className="max-w-full rounded border border-line bg-bg px-2 py-1"
          value={selected}
          onChange={(e) => setSelected(Number(e.target.value))}
        >
          {EVENTS.map((e, i) => (
            <option key={e.label} value={i}>
              {e.label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <pre className="text-[12.5px]">{JSON.stringify(event, null, 2)}</pre>
        <div className="grid content-start gap-2">
          {RULES.map((rule) => {
            const hit = matched.includes(rule);
            return (
              <div
                key={rule.name}
                data-rule={rule.name}
                data-matched={hit}
                className={`grid gap-1 rounded-lg border border-l-[5px] px-3 py-2 ${
                  hit
                    ? "border-allow bg-allow-soft"
                    : "border-line bg-bg opacity-65"
                }`}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <b className="font-mono text-[14px]">{rule.name}</b>
                  <Chip tone={hit ? "allow" : "neutral"}>
                    {hit ? `→ ${rule.target}` : "no match"}
                  </Chip>
                </span>
                <code className="border-0 bg-transparent p-0 text-[12px] [overflow-wrap:anywhere]">
                  {JSON.stringify(rule.pattern)}
                </code>
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="rule-count">
          {matched.length === 0
            ? "No rule matches, so the event is dropped."
            : `${matched.length} rule${matched.length === 1 ? "" : "s"} match${matched.length === 1 ? "es" : ""}.`}
        </b>{" "}
        <span className="text-mute">
          Every rule is checked against every event, and each matching rule
          delivers its own copy. An event nobody asked for costs nothing and
          goes nowhere.
        </span>
      </p>
    </>
  );
}
