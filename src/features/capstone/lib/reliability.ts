/** One thing going wrong while a citizen's submission is in flight. */
export type Failure =
  | "court-down"
  | "efiling-crash"
  | "court-rejects"
  | "email-down"
  | "docgen-down"
  | "api-crash";

/**
 * direct: the API saves, generates documents, files with the court and sends
 * the email inside the citizen's request. queued: the API saves and answers,
 * and each later step takes its work from a queue.
 */
export type Design = "direct" | "queued";

export interface Outcome {
  /** What the citizen's screen says. */
  citizen: "confirmed" | "error";
  filing: "delivered" | "delayed" | "needs-attention" | "lost";
  email: "sent" | "delayed" | "lost";
}

const QUEUED: Record<Failure, Outcome> = {
  "court-down": { citizen: "confirmed", filing: "delayed", email: "sent" },
  "efiling-crash": { citizen: "confirmed", filing: "delayed", email: "sent" },
  "court-rejects": {
    citizen: "confirmed",
    filing: "needs-attention",
    email: "sent",
  },
  "email-down": { citizen: "confirmed", filing: "delivered", email: "delayed" },
  "docgen-down": { citizen: "confirmed", filing: "delayed", email: "delayed" },
  // The request died before the answer, but the submission and its outgoing message were saved together.
  "api-crash": { citizen: "error", filing: "delayed", email: "delayed" },
};

const DIRECT: Record<Failure, Outcome> = {
  "court-down": { citizen: "error", filing: "lost", email: "lost" },
  "efiling-crash": { citizen: "error", filing: "lost", email: "lost" },
  "court-rejects": { citizen: "error", filing: "lost", email: "lost" },
  // The filing succeeded, then the last step failed the whole request.
  "email-down": { citizen: "error", filing: "delivered", email: "lost" },
  "docgen-down": { citizen: "error", filing: "lost", email: "lost" },
  "api-crash": { citizen: "error", filing: "lost", email: "lost" },
};

export function outcome(failure: Failure, design: Design): Outcome {
  return (design === "queued" ? QUEUED : DIRECT)[failure];
}
