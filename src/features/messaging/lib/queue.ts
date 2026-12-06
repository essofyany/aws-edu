export type MessageState = "visible" | "inflight" | "done" | "dlq";

export interface QueueMessage {
  id: number;
  /** How many times a worker has received it. */
  receives: number;
  state: MessageState;
}

export interface QueueState {
  messages: QueueMessage[];
  sent: number;
  /** maxReceiveCount of the redrive policy. */
  maxReceives: number;
}

export function emptyQueue(maxReceives: number): QueueState {
  return { messages: [], sent: 0, maxReceives };
}

const update = (
  q: QueueState,
  id: number,
  patch: Partial<QueueMessage>,
): QueueState => ({
  ...q,
  messages: q.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
});
const first = (q: QueueState, state: MessageState) =>
  q.messages.find((m) => m.state === state);

export function send(q: QueueState): QueueState {
  const id = q.sent + 1;
  return {
    ...q,
    sent: id,
    messages: [...q.messages, { id, receives: 0, state: "visible" }],
  };
}

/** A worker takes the oldest waiting message. It stays in the queue, hidden from others. */
export function receive(q: QueueState): QueueState {
  const next = first(q, "visible");
  return next
    ? update(q, next.id, { state: "inflight", receives: next.receives + 1 })
    : q;
}

/** The worker finished and deleted the message. Only now is it gone. */
export function complete(q: QueueState): QueueState {
  const busy = first(q, "inflight");
  return busy ? update(q, busy.id, { state: "done" }) : q;
}

/**
 * The worker died or failed, so the visibility timeout runs out. The message
 * comes back, or goes to the dead-letter queue once it has been received
 * maxReceives times. (SQS makes that move on the next receive; simplified here.)
 */
export function crash(q: QueueState): QueueState {
  const busy = first(q, "inflight");
  if (!busy) return q;
  return update(q, busy.id, {
    state: busy.receives >= q.maxReceives ? "dlq" : "visible",
  });
}

/** Send everything in the dead-letter queue back for another try. */
export function redrive(q: QueueState): QueueState {
  return {
    ...q,
    messages: q.messages.map((m) =>
      m.state === "dlq" ? { ...m, state: "visible", receives: 0 } : m,
    ),
  };
}

export function tally(q: QueueState): Record<MessageState, number> {
  const counts: Record<MessageState, number> = {
    visible: 0,
    inflight: 0,
    done: 0,
    dlq: 0,
  };
  for (const m of q.messages) counts[m.state] += 1;
  return counts;
}

export interface FifoMessage {
  id: string;
  /** MessageGroupId, for example a customer. */
  group: string;
  state: "waiting" | "inflight" | "done";
}

/**
 * Which messages a worker may receive right now. A standard queue offers
 * any waiting message. A FIFO queue offers only the oldest unfinished
 * message of each group, and nothing from a group that is being processed.
 */
export function receivable(
  messages: readonly FifoMessage[],
  fifo: boolean,
): string[] {
  const waiting = messages.filter((m) => m.state === "waiting");
  if (!fifo) return waiting.map((m) => m.id);
  const busyGroups = new Set(
    messages.filter((m) => m.state === "inflight").map((m) => m.group),
  );
  const seen = new Set<string>();
  return waiting
    .filter((m) => {
      if (busyGroups.has(m.group) || seen.has(m.group)) return false;
      seen.add(m.group);
      return true;
    })
    .map((m) => m.id);
}
