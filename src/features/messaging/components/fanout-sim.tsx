"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { matchesPattern, type Pattern } from "../lib/match";

const SUBSCRIBERS: readonly {
  name: string;
  does: string;
  policy: Pattern | null;
}[] = [
  {
    name: "billing-queue",
    does: "charges and refunds cards",
    policy: { eventType: ["order_placed", "order_refunded"] },
  },
  {
    name: "fraud-queue",
    does: "reviews large orders",
    policy: {
      eventType: ["order_placed"],
      amount: [{ numeric: [">=", 1000] }],
    },
  },
  {
    name: "email-queue",
    does: "writes to the customer",
    policy: { eventType: ["order_placed", "order_cancelled"] },
  },
  {
    name: "eu-tax-queue",
    does: "reports European sales",
    policy: { country: ["FR", "DE", "ES"] },
  },
  { name: "analytics-queue", does: "records everything", policy: null },
];

const EVENT_TYPES = [
  "order_placed",
  "order_cancelled",
  "order_refunded",
] as const;
const SELECT = "rounded border border-line bg-bg px-2 py-1 font-mono";

export function FanoutSim() {
  const [eventType, setEventType] = useState<string>("order_placed");
  const [amount, setAmount] = useState(250);
  const [country, setCountry] = useState("MA");
  const attributes = { eventType, amount, country };
  const delivered = SUBSCRIBERS.filter(
    (s) => s.policy === null || matchesPattern(s.policy, attributes),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-[15px]">
        <span className="font-semibold">Publish a message with:</span>
        <label htmlFor="fanout-type" className="flex items-center gap-2">
          eventType
          <select
            id="fanout-type"
            className={SELECT}
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="fanout-amount" className="flex items-center gap-2">
          amount
          <select
            id="fanout-amount"
            className={SELECT}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          >
            {[40, 250, 1000, 5000].map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="fanout-country" className="flex items-center gap-2">
          country
          <select
            id="fanout-country"
            className={SELECT}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            {["MA", "FR", "DE", "US"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-2">
        {SUBSCRIBERS.map((s) => {
          const gets = delivered.includes(s);
          return (
            <div
              key={s.name}
              data-subscriber={s.name}
              data-delivered={gets}
              className={`grid gap-x-3 gap-y-1 rounded-lg border border-l-[5px] px-3 py-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-center ${
                gets
                  ? "border-allow bg-allow-soft"
                  : "border-line bg-bg opacity-65"
              }`}
            >
              <span className="text-[15px]">
                <b className="font-mono text-[14px]">{s.name}</b>
                <span className="block text-[13.5px] text-mute">{s.does}</span>
              </span>
              <code className="border-0 bg-transparent p-0 text-[12.5px] [overflow-wrap:anywhere]">
                {s.policy ? JSON.stringify(s.policy) : "(no filter policy)"}
              </code>
              <span className="justify-self-start">
                <Chip tone={gets ? "allow" : "neutral"}>
                  {gets ? "gets a copy" : "filtered out"}
                </Chip>
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b data-testid="fanout-count">
          {delivered.length} of {SUBSCRIBERS.length} subscribers receive it.
        </b>{" "}
        <span className="text-mute">
          The publisher sent one message and knows none of them. Inside a
          policy, every key must match, and any one of a key&apos;s listed
          values is enough.
        </span>
      </p>
    </>
  );
}
