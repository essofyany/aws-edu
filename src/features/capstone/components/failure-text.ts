import type { Design, Failure, Outcome } from "../lib/reliability";

export const FAILURES: Record<
  Failure,
  { label: string; queued: string; direct: string }
> = {
  "court-down": {
    label: "the court's e-filing system is down for six hours",
    queued:
      "The citizen already has a reference number. The filing waits in the e-filing queue and is retried until the court answers. Staff see it as waiting for the court, and an alarm tells the team when it has waited too long.",
    direct:
      "The API was calling the court inside the citizen's request. The call fails, so the request fails, and the citizen is told to try again later. If they do not, the filing never happens.",
  },
  "efiling-crash": {
    label: "the e-filing service crashes in the middle of a filing",
    queued:
      "The service had not deleted the message yet, so it reappears. Its ledger shows an attempt for this submission ID with no recorded answer, so the next task does not send blindly. It asks the court whether the filing arrived, and sends again only if it did not.",
    direct:
      "The request dies with the process. Nobody knows whether the court received the filing, and nothing will try again.",
  },
  "court-rejects": {
    label: "the court rejects one filing every time it is sent",
    queued:
      "After five attempts the filing moves to the dead-letter queue. An alarm fires and the dashboard shows it as needing attention. A person fixes the cause and sends it again. Other filings were never held up.",
    direct:
      "The citizen sees an error they cannot fix. Nothing records that a filing was attempted and failed, so staff never hear of it.",
  },
  "email-down": {
    label: "the mail provider is down",
    queued:
      "Filing and email travel in separate queues. The filing reaches the court as usual. The emails wait and go out when the provider is back.",
    direct:
      "The court accepted the filing. Then the email failed, so the whole request failed, and the citizen sees an error. They submit again, and the court now has two filings.",
  },
  "docgen-down": {
    label: "the doc-gen instance dies",
    queued:
      "The citizen was answered before doc-gen was ever called. The background job's request to doc-gen fails, so the job returns to the documents queue and is tried again with growing pauses. A replacement instance starts from the latest snapshot, the next attempt succeeds, and the filing continues, late but complete.",
    direct:
      "The API asks doc-gen for the documents while the citizen waits. There is no answer, so it cannot file, and the citizen's request fails.",
  },
  "api-crash": {
    label: "the API crashes just after saving the submission",
    queued:
      "The citizen sees an error and may try again, which the API recognises as the same submission. The submission and its outgoing job were saved together, so the job is sent as soon as an API task is back.",
    direct:
      "The submission is in the database and nothing else will ever happen to it. Nobody is told.",
  },
};

export const FILING: Record<
  Outcome["filing"],
  { stamp: string; text: string; good: boolean }
> = {
  delivered: {
    stamp: "Unaffected",
    text: "reaches the court on time",
    good: true,
  },
  delayed: { stamp: "Delayed", text: "reaches the court late", good: true },
  "needs-attention": {
    stamp: "Set aside",
    text: "set aside for a person, not lost",
    good: true,
  },
  lost: { stamp: "Lost", text: "never reaches the court", good: false },
};

export const CITIZEN: Record<Outcome["citizen"], string> = {
  confirmed: "sees a reference number",
  error: "sees an error",
};

export const EMAIL: Record<Outcome["email"], string> = {
  sent: "sent as usual",
  delayed: "sent late",
  lost: "never sent",
};

export const DESIGN_NAME: Record<Design, string> = {
  direct: "Everything in one request",
  queued: "Queues between the steps",
};
