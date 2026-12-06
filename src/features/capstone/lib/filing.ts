/**
 * The e-filing service's ledger: one record per submission ID, guarded by a
 * unique index, written before anything is sent to the court.
 */
export type LedgerState = "none" | "sending" | "filed";

export type Action = "send" | "skip" | "wait" | "ask-court" | "set-aside";

export interface Situation {
  state: LedgerState;
  /** Has the earlier attempt's time limit passed? If not, another task is still on it. */
  leaseExpired: boolean;
  /** Can the court be asked whether it holds a filing with this submission ID? */
  courtHasLookup: boolean;
}

/** What to do with a message for this submission. The rule: never send on a guess. */
export function decide(s: Situation): Action {
  if (s.state === "filed") return "skip";
  if (s.state === "none") return "send";
  if (!s.leaseExpired) return "wait";
  // An attempt was started and nobody recorded how it ended. The court may or may not have it.
  return s.courtHasLookup ? "ask-court" : "set-aside";
}

/** accepted: the court said yes. refused: it clearly did not take it. no-answer: a timeout or a crash. */
export type AttemptResult = "accepted" | "refused" | "no-answer";

export function afterAttempt(result: AttemptResult): {
  state: LedgerState;
  message: "delete" | "retry";
} {
  if (result === "accepted") return { state: "filed", message: "delete" };
  if (result === "refused") return { state: "none", message: "retry" };
  return { state: "sending", message: "retry" };
}

export type Scenario =
  | "duplicate-message"
  | "crash-after-accept"
  | "timeout-not-received"
  | "court-refuses";

interface Delivery {
  result: AttemptResult;
  /** Did the filing actually arrive at the court? */
  arrives: boolean;
}

/** Each scenario is two deliveries of the same message, the second after the first one's time limit. */
const SCRIPTS: Record<Scenario, readonly [Delivery, Delivery]> = {
  "duplicate-message": [
    { result: "accepted", arrives: true },
    { result: "accepted", arrives: true },
  ],
  "crash-after-accept": [
    { result: "no-answer", arrives: true },
    { result: "accepted", arrives: true },
  ],
  "timeout-not-received": [
    { result: "no-answer", arrives: false },
    { result: "accepted", arrives: true },
  ],
  "court-refuses": [
    { result: "refused", arrives: false },
    { result: "accepted", arrives: true },
  ],
};

export interface ScenarioResult {
  /** How many times the court received this one filing. */
  courtReceived: number;
  end: "filed" | "set-aside" | "retrying";
}

export function runScenario(
  scenario: Scenario,
  options: { ledger: boolean; courtHasLookup: boolean },
): ScenarioResult {
  let state: LedgerState = "none";
  let courtReceived = 0;

  const attempt = (delivery: Delivery) => {
    if (delivery.arrives) courtReceived += 1;
    state = afterAttempt(delivery.result).state;
  };

  for (const delivery of SCRIPTS[scenario]) {
    if (!options.ledger) {
      // Without a ledger every delivery is simply sent.
      attempt(delivery);
      continue;
    }
    const action = decide({
      state,
      leaseExpired: true,
      courtHasLookup: options.courtHasLookup,
    });
    if (action === "set-aside") return { courtReceived, end: "set-aside" };
    if (action === "send") attempt(delivery);
    if (action === "ask-court") {
      if (courtReceived > 0) state = "filed";
      else attempt(delivery);
    }
  }
  return { courtReceived, end: state === "filed" ? "filed" : "retrying" };
}
