"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import {
  complete,
  crash,
  emptyQueue,
  type MessageState,
  type QueueState,
  receive,
  redrive,
  send,
  tally,
} from "../lib/queue";

const MAX_RECEIVES = 3;
const start = (): QueueState => send(send(emptyQueue(MAX_RECEIVES)));

const LANES: readonly { state: MessageState; title: string; note: string }[] = [
  { state: "visible", title: "Waiting", note: "any worker may take it" },
  {
    state: "inflight",
    title: "Being processed",
    note: "hidden from other workers",
  },
  { state: "done", title: "Done", note: "deleted by the worker" },
  {
    state: "dlq",
    title: "Dead-letter queue",
    note: `failed ${MAX_RECEIVES} times`,
  },
];

export function QueueSim() {
  const [queue, setQueue] = useState<QueueState>(start);
  const [message, setMessage] = useState(
    "Two orders are waiting. Let a worker take one, then decide whether it finishes or crashes.",
  );
  const counts = tally(queue);
  const act = (next: QueueState, text: string) => {
    setQueue(next);
    setMessage(text);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn"
          onClick={() =>
            act(
              send(queue),
              "The producer sent a message and carried on. It does not wait for the work.",
            )
          }
        >
          Send a message
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={counts.visible === 0}
          onClick={() =>
            act(
              receive(queue),
              "A worker received the oldest message. It is still in the queue, only hidden, and its visibility timeout is running.",
            )
          }
        >
          Worker takes one
        </button>
        <button
          type="button"
          className="btn"
          disabled={counts.inflight === 0}
          onClick={() =>
            act(
              complete(queue),
              "The worker finished and deleted the message. Deleting is what removes it for good.",
            )
          }
        >
          Worker finishes
        </button>
        <button
          type="button"
          className="btn"
          disabled={counts.inflight === 0}
          onClick={() => {
            const next = crash(queue);
            act(
              next,
              tally(next).dlq > counts.dlq
                ? `That was its ${MAX_RECEIVES}rd failed attempt, so the message moved to the dead-letter queue instead of being retried forever.`
                : "The worker died without deleting it. The timeout ran out, and the message is back for another worker.",
            );
          }}
        >
          Worker crashes
        </button>
        <button
          type="button"
          className="btn"
          disabled={counts.dlq === 0}
          onClick={() =>
            act(
              redrive(queue),
              "The bug is fixed, so the dead letters were sent back to the queue for another try.",
            )
          }
        >
          Redrive dead letters
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {LANES.map((lane) => (
          <div
            key={lane.state}
            data-lane={lane.state}
            className={`grid content-start gap-2 rounded-lg p-2.5 ${lane.state === "dlq" ? "bg-deny-soft" : "bg-code"}`}
          >
            <div>
              <b className="font-display">
                {lane.title}{" "}
                <span className="font-mono text-sm font-medium">
                  ({counts[lane.state]})
                </span>
              </b>
              <div className="text-[12.5px] text-mute">{lane.note}</div>
            </div>
            <div className="flex min-h-9 flex-wrap gap-1.5">
              {queue.messages
                .filter((m) => m.state === lane.state)
                .map((m) => (
                  <span
                    key={m.id}
                    className="rounded-md border-[1.5px] border-line bg-panel px-2 py-1 font-mono text-[12.5px]"
                  >
                    order-{100 + m.id}
                    {m.receives > 0 && lane.state !== "done" && (
                      <span className="text-mute"> ×{m.receives}</span>
                    )}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-mute">
        ×2 after a name means the message has been received twice.{" "}
        <Chip>max receives: {MAX_RECEIVES}</Chip>
      </p>
      <Note>
        <span data-testid="queue-message" aria-live="polite">
          {message}
        </span>
      </Note>
    </>
  );
}
