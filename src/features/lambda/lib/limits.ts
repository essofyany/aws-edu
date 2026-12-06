/** Walls of an on-demand Lambda function. The timeout doubled to 30 minutes in November 2026. */
export const LIMITS = {
  timeoutSeconds: 1800,
  memoryMb: 10_240,
  syncPayloadMb: 6,
  asyncPayloadMb: 1,
} as const;

export interface Job {
  /** How long one run takes. */
  seconds: number;
  memoryMb: number;
  /** Size of the event going in. */
  payloadMb: number;
  /** sync: the caller waits for the answer. async: it does not. */
  invocation: "sync" | "async";
  /** WebSockets, long polling, anything that keeps a client attached. */
  holdsConnections: boolean;
}

export type LimitId = "time" | "memory" | "payload" | "connections";

export function checkJob(job: Job): { id: LimitId; ok: boolean }[] {
  const payloadLimit =
    job.invocation === "sync" ? LIMITS.syncPayloadMb : LIMITS.asyncPayloadMb;
  return [
    { id: "time", ok: job.seconds <= LIMITS.timeoutSeconds },
    { id: "memory", ok: job.memoryMb <= LIMITS.memoryMb },
    { id: "payload", ok: job.payloadMb <= payloadLimit },
    { id: "connections", ok: !job.holdsConnections },
  ];
}

export function fits(job: Job): boolean {
  return checkJob(job).every((check) => check.ok);
}
