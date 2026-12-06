import { describe, expect, it } from "vitest";
import { matchesPattern } from "./match";
import {
  complete,
  crash,
  emptyQueue,
  type FifoMessage,
  receivable,
  receive,
  redrive,
  send,
  tally,
} from "./queue";
import { backlogAfter, isProcessedTwice, workersNeeded } from "./workers";

describe("queue", () => {
  const q3 = () => send(send(send(emptyQueue(3))));

  it("hides a received message from other workers until it is deleted", () => {
    const q = receive(q3());
    expect(tally(q)).toEqual({ visible: 2, inflight: 1, done: 0, dlq: 0 });
    expect(tally(complete(q))).toEqual({
      visible: 2,
      inflight: 0,
      done: 1,
      dlq: 0,
    });
  });

  it("gives the oldest waiting message first", () => {
    const q = receive(q3());
    expect(q.messages.find((m) => m.state === "inflight")?.id).toBe(1);
  });

  it("returns a message to the queue when its worker crashes", () => {
    const q = crash(receive(q3()));
    expect(tally(q)).toEqual({ visible: 3, inflight: 0, done: 0, dlq: 0 });
    expect(q.messages[0].receives).toBe(1);
  });

  it("moves a message to the dead-letter queue after too many failed receives", () => {
    let q = send(emptyQueue(3));
    for (let i = 0; i < 3; i++) q = crash(receive(q));
    expect(tally(q)).toEqual({ visible: 0, inflight: 0, done: 0, dlq: 1 });
  });

  it("redrives dead letters back to the queue with a fresh count", () => {
    let q = send(emptyQueue(1));
    q = redrive(crash(receive(q)));
    expect(tally(q).visible).toBe(1);
    expect(q.messages[0].receives).toBe(0);
  });

  it("does nothing when there is nothing to act on", () => {
    const empty = emptyQueue(3);
    expect(receive(empty)).toEqual(empty);
    expect(complete(empty)).toEqual(empty);
    expect(crash(empty)).toEqual(empty);
  });
});

describe("receivable (FIFO groups)", () => {
  const m = (
    id: string,
    group: string,
    state: FifoMessage["state"] = "waiting",
  ): FifoMessage => ({
    id,
    group,
    state,
  });

  it("lets a standard queue hand out any waiting message", () => {
    expect(
      receivable([m("A1", "A"), m("A2", "A"), m("B1", "B")], false),
    ).toEqual(["A1", "A2", "B1"]);
  });

  it("offers only the first message of each group in a FIFO queue", () => {
    expect(
      receivable([m("A1", "A"), m("B1", "B"), m("A2", "A")], true),
    ).toEqual(["A1", "B1"]);
  });

  it("blocks a group while one of its messages is being processed, but not other groups", () => {
    expect(
      receivable([m("A1", "A", "inflight"), m("B1", "B"), m("A2", "A")], true),
    ).toEqual(["B1"]);
  });

  it("moves on once the earlier message is done", () => {
    expect(
      receivable([m("A1", "A", "done"), m("A2", "A"), m("A3", "A")], true),
    ).toEqual(["A2"]);
  });
});

describe("matchesPattern", () => {
  const order = { eventType: "order_placed", amount: 5000, country: "MA" };

  it("matches when every key has one acceptable value", () => {
    expect(
      matchesPattern({ eventType: ["order_placed", "order_refunded"] }, order),
    ).toBe(true);
    expect(matchesPattern({ eventType: ["order_cancelled"] }, order)).toBe(
      false,
    );
    expect(
      matchesPattern({ eventType: ["order_placed"], country: ["FR"] }, order),
    ).toBe(false);
  });

  it("ignores fields the pattern does not mention, and matches everything when empty", () => {
    expect(matchesPattern({}, order)).toBe(true);
  });

  it("supports numeric comparisons and prefixes", () => {
    expect(matchesPattern({ amount: [{ numeric: [">=", 1000] }] }, order)).toBe(
      true,
    );
    expect(matchesPattern({ amount: [{ numeric: ["<", 1000] }] }, order)).toBe(
      false,
    );
    expect(matchesPattern({ eventType: [{ prefix: "order_" }] }, order)).toBe(
      true,
    );
  });

  it("fails when a required field is missing", () => {
    expect(matchesPattern({ currency: ["MAD"] }, order)).toBe(false);
  });

  it("walks nested objects, as EventBridge patterns do", () => {
    const event = {
      source: "aws.s3",
      detail: {
        bucket: { name: "acme-uploads" },
        object: { key: "images/cat.png" },
      },
    };
    const pattern = {
      source: ["aws.s3"],
      detail: {
        bucket: { name: ["acme-uploads"] },
        object: { key: [{ prefix: "images/" }] },
      },
    };
    expect(matchesPattern(pattern, event)).toBe(true);
    expect(
      matchesPattern(pattern, {
        ...event,
        detail: { ...event.detail, object: { key: "docs/a.pdf" } },
      }),
    ).toBe(false);
  });
});

describe("workers", () => {
  it("sizes the fleet from arrival rate and time per message", () => {
    expect(workersNeeded(60, 5)).toBe(5);
    expect(workersNeeded(100, 6)).toBe(10);
    expect(workersNeeded(0, 5)).toBe(0);
  });

  it("grows a backlog only when messages arrive faster than they are handled", () => {
    expect(backlogAfter(10, 60, 5, 5)).toBe(0);
    expect(backlogAfter(10, 60, 5, 2)).toBe(360);
    expect(backlogAfter(10, 60, 5, 8)).toBe(0);
  });

  it("processes a message twice when the job outlasts the visibility timeout", () => {
    expect(isProcessedTwice(120, 30)).toBe(true);
    expect(isProcessedTwice(20, 30)).toBe(false);
  });
});
