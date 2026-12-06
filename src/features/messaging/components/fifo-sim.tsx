"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { type FifoMessage, receivable } from "../lib/queue";

const START: readonly FifoMessage[] = [
  { id: "A1", group: "A", state: "waiting" },
  { id: "B1", group: "B", state: "waiting" },
  { id: "A2", group: "A", state: "waiting" },
  { id: "A3", group: "A", state: "waiting" },
  { id: "B2", group: "B", state: "waiting" },
];

const WHAT: Record<string, string> = {
  A1: "create order",
  A2: "add item",
  A3: "pay",
  B1: "create order",
  B2: "cancel",
};

export function FifoSim() {
  const [fifo, setFifo] = useState(false);
  const [messages, setMessages] = useState<readonly FifoMessage[]>(START);
  const [log, setLog] = useState<readonly string[]>([]);
  const open = receivable(messages, fifo);

  const outOfOrder = log.some((id, i) =>
    log
      .slice(i + 1)
      .some((later) => later[0] === id[0] && Number(later[1]) < Number(id[1])),
  );

  function click(m: FifoMessage) {
    if (m.state === "inflight") {
      setMessages(
        messages.map((x) => (x.id === m.id ? { ...x, state: "done" } : x)),
      );
    } else if (m.state === "waiting" && open.includes(m.id)) {
      setMessages(
        messages.map((x) => (x.id === m.id ? { ...x, state: "inflight" } : x)),
      );
      setLog([...log, m.id]);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <fieldset className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[15px]">
          <legend className="sr-only">Queue type</legend>
          <span className="font-semibold">Queue type:</span>
          {[false, true].map((value) => (
            <label key={String(value)} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="fifo-type"
                id={`fifo-type-${value ? "fifo" : "standard"}`}
                checked={fifo === value}
                onChange={() => {
                  setFifo(value);
                  setMessages(START);
                  setLog([]);
                }}
              />
              {value ? "FIFO" : "Standard"}
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setMessages(START);
            setLog([]);
          }}
        >
          Start over
        </button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(104px,1fr))] gap-2">
        {messages.map((m) => {
          const takeable = m.state === "waiting" && open.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              data-message={m.id}
              data-state={
                m.state === "waiting" ? (takeable ? "open" : "locked") : m.state
              }
              disabled={
                m.state === "done" || (m.state === "waiting" && !takeable)
              }
              onClick={() => click(m)}
              className={`grid gap-0.5 rounded-lg border-[1.5px] p-2 text-left text-[13.5px] ${
                m.state === "done"
                  ? "border-line bg-code text-mute line-through"
                  : m.state === "inflight"
                    ? "cursor-pointer border-accent bg-accent-soft"
                    : takeable
                      ? "cursor-pointer border-allow bg-allow-soft"
                      : "border-dashed border-line bg-bg opacity-55"
              }`}
            >
              <b className="font-mono">{m.id}</b>
              <span>customer {m.group}</span>
              <span className="text-mute">{WHAT[m.id]}</span>
              <span className="font-mono text-[11.5px] text-mute">
                {m.state === "done"
                  ? "done"
                  : m.state === "inflight"
                    ? "processing: click to finish"
                    : takeable
                      ? "click to take"
                      : "locked"}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b>Order the workers started them in:</b>{" "}
        <span data-testid="fifo-log" className="font-mono">
          {log.length ? log.join(" → ") : "nothing yet"}
        </span>
        {outOfOrder && (
          <b data-testid="fifo-warning" className="text-deny">
            {" "}
            A customer&apos;s steps ran out of order.
          </b>
        )}
      </p>
      <Note>
        {fifo
          ? "Each customer is a message group. Only the first unfinished message of a group can be taken, and a group with a message in progress is locked. Customer B is never held up by customer A."
          : "A standard queue hands out any waiting message to any worker. Take A3 before A1 and you have paid for an order that does not exist yet. Then switch to FIFO."}
      </Note>
    </>
  );
}
