"use client";

import { useState } from "react";
import { Stamp } from "@/components/ui";
import {
  PEOPLE,
  PERSON_IDS,
  type PersonId,
  policiesFor,
  REQUESTS,
  type RequestId,
  requestById,
} from "../data/world";
import { evaluate } from "../lib/policy-engine";
import { useIamStore } from "../store/iam-store";
import { DecisionReason } from "./decision-reason";

const SELECT =
  "max-w-full rounded-t-md border-b-[3px] border-accent bg-accent-soft px-1.5 font-[inherit]";

export function HeroDesk() {
  const memberships = useIamStore((s) => s.memberships);
  const [who, setWho] = useState<PersonId>("amina");
  const [what, setWhat] = useState<RequestId>("delprod");

  const request = requestById(what);
  const decision = evaluate(policiesFor(memberships, who), request);
  const groups = memberships[who].join(" + ") || "no group";

  return (
    <div className="grid items-center gap-x-6 gap-y-[18px] rounded-[10px] border-[1.5px] border-ink bg-panel p-[22px] shadow-[6px_6px_0_var(--ink)] grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="font-display text-[clamp(20px,2.6vw,28px)] leading-normal font-bold">
        <select
          id="hero-who"
          aria-label="Who"
          className={SELECT}
          value={who}
          onChange={(e) => setWho(e.target.value as PersonId)}
        >
          {PERSON_IDS.map((id) => (
            <option key={id} value={id}>
              {PEOPLE[id].name}, the {PEOPLE[id].job},
            </option>
          ))}
        </select>{" "}
        wants to{" "}
        <select
          id="hero-what"
          aria-label="Action"
          className={SELECT}
          value={what}
          onChange={(e) => setWhat(e.target.value as RequestId)}
        >
          {REQUESTS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.text}
            </option>
          ))}
        </select>
        .
      </div>
      <div className="justify-self-start sm:justify-self-center">
        <Stamp
          key={`${who}-${what}-${decision.kind}`}
          allowed={decision.allowed}
          testId="hero-stamp"
        />
      </div>
      <p className="col-span-full max-w-none border-t border-dashed border-line pt-3.5 text-[15.5px] text-mute">
        {PEOPLE[who].name} is in <b className="text-ink">{groups}</b>. The
        request is <code>{request.action}</code> on{" "}
        <code>{request.resource}</code>.{" "}
        <DecisionReason decision={decision} who={PEOPLE[who].name} />
      </p>
    </div>
  );
}
