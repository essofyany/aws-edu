"use client";

import { Chip, Note } from "@/components/ui";
import {
  GROUP_NAMES,
  PEOPLE,
  PERSON_IDS,
  policiesFor,
  REQUESTS,
} from "../data/world";
import { evaluate } from "../lib/policy-engine";
import { useIamStore } from "../store/iam-store";

const TH =
  "border-b border-line px-2.5 py-2 text-left font-mono text-[12.5px] font-semibold tracking-wide text-mute uppercase";
const TD = "border-b border-line px-2.5 py-2 align-top";

export function GroupMatrix() {
  const memberships = useIamStore((s) => s.memberships);
  const toggle = useIamStore((s) => s.toggleMembership);
  const saraInBoth =
    memberships.sara.includes("Admins") &&
    memberships.sara.includes("Developers");

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-[15px]">
          <thead>
            <tr>
              <th className={TH}>User</th>
              {GROUP_NAMES.map((g) => (
                <th key={g} className={TH}>
                  {g}
                </th>
              ))}
              <th className={TH}>What they can do now</th>
            </tr>
          </thead>
          <tbody>
            {PERSON_IDS.map((id) => {
              const policies = policiesFor(memberships, id);
              return (
                <tr key={id}>
                  <td className={TD}>
                    <b>{PEOPLE[id].name}</b>
                  </td>
                  {GROUP_NAMES.map((g) => (
                    <td key={g} className={`${TD} text-center`}>
                      <input
                        type="checkbox"
                        id={`member-${id}-${g}`}
                        aria-label={`${PEOPLE[id].name} in ${g}`}
                        className="size-[18px]"
                        checked={memberships[id].includes(g)}
                        onChange={() => toggle(id, g)}
                      />
                    </td>
                  ))}
                  <td className={TD}>
                    <div className="flex flex-wrap gap-1.5">
                      {REQUESTS.map((r) => {
                        const ok = evaluate(policies, r).allowed;
                        return (
                          <Chip key={r.id} tone={ok ? "allow" : "deny"}>
                            {ok ? "✓" : "✕"} {r.text}
                          </Chip>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Note>
        {saraInBoth ? (
          "Sara can no longer delete production data. Admins says Allow, but Developers carries an explicit Deny, and a Deny always wins. Chapter 05 shows why."
        ) : (
          <>
            Challenge: put Sara in <b>Developers</b> as well as Admins, then
            look at her chips.
          </>
        )}
      </Note>
    </>
  );
}
