"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { type FailurePath, failurePath, type Invocation } from "../lib/invoke";

const TYPES: Record<
  Invocation,
  { label: string; example: string; how: string; net: string }
> = {
  sync: {
    label: "Synchronous",
    example: "a function URL, API Gateway, a load balancer",
    how: "The caller waits for the answer and gets the function's result or its error.",
    net: "",
  },
  async: {
    label: "Asynchronous",
    example: "S3, EventBridge, SNS",
    how: "The caller hands the event to Lambda and leaves. Lambda keeps it in its own internal queue and calls the function.",
    net: "An on-failure destination is set",
  },
  queue: {
    label: "Polled from a queue",
    example: "SQS",
    how: "Lambda reads the queue on your behalf and calls the function with batches. A failed message goes back to the queue.",
    net: "The queue has a dead-letter queue",
  },
  stream: {
    label: "Polled from a stream",
    example: "Kinesis, DynamoDB Streams, DocumentDB change streams",
    how: "Lambda reads records in order and calls the function with batches. Order matters, so a failed batch is retried before anything after it.",
    net: "Max retries and an on-failure destination are set",
  },
};

const ENDS: Record<
  FailurePath["ends"],
  { title: string; good: boolean; text: string }
> = {
  "caller-sees-error": {
    title: "The caller gets the error",
    good: true,
    text: "Lambda does not retry. Whoever called decides: a browser shows an error, an SDK may try again.",
  },
  dropped: {
    title: "The event is thrown away",
    good: false,
    text: "After the last retry Lambda discards it, silently. Nothing is left to inspect or replay.",
  },
  destination: {
    title: "A record goes to the destination",
    good: true,
    text: "The failed event and its error are sent to a queue, topic or bucket you chose, where you can inspect and replay it.",
  },
  "dead-letter-queue": {
    title: "The message moves to the dead-letter queue",
    good: true,
    text: "The queue's own redrive policy sets the number of tries. Lambda adds nothing here: this is the SQS behaviour from the messaging lesson.",
  },
  expires: {
    title: "It is retried until the queue deletes it",
    good: false,
    text: "With no dead-letter queue the message returns again and again for the whole retention period, up to 14 days, and then vanishes.",
  },
  blocked: {
    title: "Everything behind it waits",
    good: false,
    text: "Lambda retries the same batch until it succeeds or the records expire. One bad record can hold up the stream for a day.",
  },
};

export function InvokeSim() {
  const [type, setType] = useState<Invocation>("async");
  const [net, setNet] = useState(false);
  const info = TYPES[type];
  const path = failurePath(type, net);
  const end = ENDS[path.ends];

  return (
    <>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">How the function is invoked</legend>
        {(Object.keys(TYPES) as Invocation[]).map((key) => (
          <button
            key={key}
            type="button"
            className="choice rounded-lg px-3 py-1.5 text-[14.5px] font-semibold"
            data-invoke={key}
            aria-pressed={type === key}
            onClick={() => setType(key)}
          >
            {TYPES[key].label}
          </button>
        ))}
      </fieldset>
      <p className="text-[15.5px]">
        <b>Used by {info.example}.</b>{" "}
        <span className="text-mute">{info.how}</span>
      </p>
      {info.net && (
        <label className="flex items-center gap-2 text-[15px] font-semibold">
          <input
            type="checkbox"
            id="invoke-net"
            className="size-[18px]"
            checked={net}
            onChange={() => setNet(!net)}
          />
          {info.net}
        </label>
      )}
      <div
        className={`grid gap-1.5 rounded-lg border border-l-[5px] px-3.5 py-3 ${
          end.good ? "border-allow bg-allow-soft" : "border-deny bg-deny-soft"
        }`}
        aria-live="polite"
      >
        <span className="text-[13.5px] font-semibold text-mute">
          If the function fails every time:
        </span>
        <span className="flex flex-wrap items-center gap-2.5">
          <b data-testid="invoke-end" className="font-display text-[19px]">
            {end.title}
          </b>
          <Chip tone={end.good ? "allow" : "deny"}>
            <span data-testid="invoke-attempts">
              {path.attempts === "until-expiry"
                ? "tries: no fixed limit"
                : `${path.attempts} ${path.attempts === 1 ? "try" : "tries"}`}
            </span>
          </Chip>
          <Chip>
            retried by:{" "}
            {path.retriedBy === "caller"
              ? "nobody but the caller"
              : path.retriedBy === "lambda"
                ? "Lambda"
                : "the queue"}
          </Chip>
        </span>
        <span className="text-[15px] text-mute">{end.text}</span>
      </div>
    </>
  );
}
