/** How the event reaches the function. */
export type Invocation = "sync" | "async" | "queue" | "stream";

export interface FailurePath {
  /** Total tries, counting the first. */
  attempts: number | "until-expiry";
  retriedBy: "caller" | "lambda" | "queue";
  ends:
    | "caller-sees-error"
    | "dropped"
    | "destination"
    | "dead-letter-queue"
    | "expires"
    | "blocked";
}

/** maxReceiveCount of the example queue. */
const QUEUE_ATTEMPTS = 3;

/**
 * What happens to an event whose function keeps failing.
 * `safetyNet` is an on-failure destination, or for a queue its dead-letter queue.
 */
export function failurePath(type: Invocation, safetyNet: boolean): FailurePath {
  switch (type) {
    case "sync":
      return { attempts: 1, retriedBy: "caller", ends: "caller-sees-error" };
    case "async":
      // One try plus two retries by default.
      return {
        attempts: 3,
        retriedBy: "lambda",
        ends: safetyNet ? "destination" : "dropped",
      };
    case "queue":
      return safetyNet
        ? {
            attempts: QUEUE_ATTEMPTS,
            retriedBy: "queue",
            ends: "dead-letter-queue",
          }
        : { attempts: "until-expiry", retriedBy: "queue", ends: "expires" };
    case "stream":
      return safetyNet
        ? { attempts: QUEUE_ATTEMPTS, retriedBy: "lambda", ends: "destination" }
        : { attempts: "until-expiry", retriedBy: "lambda", ends: "blocked" };
  }
}
