export type Safeguard = "outbox" | "dlq" | "idempotency" | "alarms" | "sweeper";

export const ALL_SAFEGUARDS: readonly Safeguard[] = [
  "outbox",
  "dlq",
  "idempotency",
  "alarms",
  "sweeper",
];

export type HazardId =
  | "save-send-gap"
  | "poison-forever"
  | "double-filing"
  | "unnoticed"
  | "outlasts-retention"
  | "silent-loss";

/** Ways a filing can still go wrong once queues are in place, and what closes each. */
export const HAZARDS: readonly {
  id: HazardId;
  coveredBy: readonly Safeguard[];
}[] = [
  { id: "save-send-gap", coveredBy: ["outbox", "sweeper"] },
  { id: "poison-forever", coveredBy: ["dlq"] },
  { id: "double-filing", coveredBy: ["idempotency"] },
  { id: "unnoticed", coveredBy: ["alarms"] },
  { id: "outlasts-retention", coveredBy: ["alarms"] },
  { id: "silent-loss", coveredBy: ["sweeper"] },
];

/** Hazards that none of the enabled safeguards covers. */
export function uncovered(enabled: readonly Safeguard[]): HazardId[] {
  return HAZARDS.filter(
    (hazard) => !hazard.coveredBy.some((s) => enabled.includes(s)),
  ).map((h) => h.id);
}
