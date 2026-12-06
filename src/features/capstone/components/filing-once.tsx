"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { runScenario, type Scenario } from "../lib/filing";

const SCENARIOS: Record<Scenario, string> = {
  "duplicate-message": "the queue delivers the same message twice",
  "crash-after-accept": "the service crashes just after the court accepted",
  "timeout-not-received": "the request times out and never reached the court",
  "court-refuses": "the court answers with an error, then recovers",
};

const NAIVE: Record<Scenario, string> = {
  "duplicate-message":
    "Both deliveries are sent. The court opens two cases for one submission.",
  "crash-after-accept":
    "The court accepted, the service died before deleting its message, and the message came back. With no record of the first attempt, it is sent again.",
  "timeout-not-received":
    "The second delivery is sent and accepted. No harm this time, and only by luck: the service could not tell this apart from the crash that files twice.",
  "court-refuses":
    "The court clearly did not take it, so sending again is safe, with or without a ledger.",
};

function withLedger(scenario: Scenario, lookup: boolean): string {
  switch (scenario) {
    case "duplicate-message":
      return "The first delivery is recorded as filed. The second finds that record and is dropped without a call to the court.";
    case "crash-after-accept":
      return lookup
        ? "The ledger shows an attempt with no recorded answer. The service asks the court, which already holds that submission ID, so it records the filing as done and sends nothing."
        : "The ledger shows an attempt with no recorded answer, and the court cannot be asked. Sending again might file twice, so the service stops and sets the filing aside. A person confirms with the court that it arrived.";
    case "timeout-not-received":
      return lookup
        ? "The ledger shows an attempt with no recorded answer. The service asks the court, which has nothing under that submission ID, so sending again is safe."
        : "The service cannot know the request never arrived, and it refuses to guess. The filing is set aside, a person checks with the court, and releases it to be sent.";
    case "court-refuses":
      return "An explicit error means the court did not take it. The claim in the ledger is released and the next attempt goes through.";
  }
}

const END = {
  filed: "filed",
  "set-aside": "set aside for a person",
  retrying: "still retrying",
} as const;

export function FilingOnce() {
  const [scenario, setScenario] = useState<Scenario>("crash-after-accept");
  const [ledger, setLedger] = useState(false);
  const [lookup, setLookup] = useState(true);
  const result = runScenario(scenario, { ledger, courtHasLookup: lookup });
  const twice = result.courtReceived > 1;

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 text-[15px]">
        <label
          htmlFor="once-scenario"
          className="flex flex-wrap items-center gap-2"
        >
          One submission is being filed, and
          <select
            id="once-scenario"
            className="max-w-full rounded border border-line bg-bg px-2 py-1"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as Scenario)}
          >
            {(Object.keys(SCENARIOS) as Scenario[]).map((key) => (
              <option key={key} value={key}>
                {SCENARIOS[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            id="once-ledger"
            className="size-[18px]"
            checked={ledger}
            onChange={() => setLedger(!ledger)}
          />
          The e-filing service keeps a ledger, one record per submission ID
        </label>
        <label
          className={`flex items-center gap-2 ${ledger ? "" : "opacity-40"}`}
        >
          <input
            type="checkbox"
            id="once-lookup"
            className="size-[18px]"
            checked={lookup}
            disabled={!ledger}
            onChange={() => setLookup(!lookup)}
          />
          The court can be asked whether it holds a submission ID
        </label>
      </div>
      <div
        className={`grid gap-1.5 rounded-lg border border-l-[5px] px-3.5 py-3 ${
          twice ? "border-deny bg-deny-soft" : "border-allow bg-allow-soft"
        }`}
        aria-live="polite"
      >
        <span className="flex flex-wrap items-center gap-2.5">
          <b className="font-display text-[20px]">
            The court received this filing{" "}
            <span data-testid="once-count">{result.courtReceived}</span>{" "}
            {result.courtReceived === 1 ? "time" : "times"}
          </b>
          <Chip
            tone={twice ? "deny" : result.end === "filed" ? "allow" : "neutral"}
          >
            <span data-testid="once-end">
              {twice ? "a duplicate case" : END[result.end]}
            </span>
          </Chip>
        </span>
        <span className="text-[15px] text-mute">
          {ledger ? withLedger(scenario, lookup) : NAIVE[scenario]}
        </span>
      </div>
      <Note>
        {ledger
          ? "The ledger turns every case into one of three: send, skip, or stop and find out. It never sends on a guess. The count above cannot pass one."
          : "A queue delivers at least once, so a service that sends whatever it receives will sooner or later file twice. Turn the ledger on."}
      </Note>
    </>
  );
}
