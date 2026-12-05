"use client";

import { useState } from "react";
import { Note } from "@/components/ui";
import { ACCOUNT_ID } from "../data/world";
import type { Effect } from "../lib/policy-engine";

type ServiceKey = "s3" | "ec2" | "dynamodb";

const SERVICES: Record<
  ServiceKey,
  {
    name: string;
    resource: string;
    thing: string;
    actions: readonly (readonly [string, string])[];
  }
> = {
  s3: {
    name: "S3 (file storage)",
    resource: "arn:aws:s3:::acme-reports/*",
    thing: "objects in the acme-reports bucket",
    actions: [
      ["GetObject", "download files"],
      ["PutObject", "upload files"],
      ["DeleteObject", "delete files"],
    ],
  },
  ec2: {
    name: "EC2 (virtual servers)",
    resource: `arn:aws:ec2:eu-west-1:${ACCOUNT_ID}:instance/i-0abc123`,
    thing: "the server i-0abc123",
    actions: [
      ["StartInstances", "start servers"],
      ["StopInstances", "stop servers"],
      ["TerminateInstances", "destroy servers"],
    ],
  },
  dynamodb: {
    name: "DynamoDB (database)",
    resource: `arn:aws:dynamodb:eu-west-1:${ACCOUNT_ID}:table/Orders`,
    thing: "the Orders table",
    actions: [
      ["GetItem", "read rows"],
      ["PutItem", "write rows"],
      ["DeleteItem", "delete rows"],
    ],
  },
};

const LEGEND =
  "mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase";
const FIELDSET = "mb-3 flex flex-wrap gap-x-3.5 gap-y-1.5";
const LABEL = "flex items-center gap-1.5 text-[15px]";

function joinWords(words: string[]): string {
  return words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

export function PolicyBuilder() {
  const [effect, setEffect] = useState<Effect>("Allow");
  const [service, setService] = useState<ServiceKey>("s3");
  const [picked, setPicked] = useState<readonly string[]>(["GetObject"]);
  const [allResources, setAllResources] = useState(false);

  const svc = SERVICES[service];
  const actions = svc.actions.filter(([name]) => picked.includes(name));
  const names = actions.map(([name]) => `${service}:${name}`);
  const policy = {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: effect,
        Action: names.length === 1 ? names[0] : names,
        Resource: allResources ? "*" : svc.resource,
      },
    ],
  };

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div>
        <fieldset className={FIELDSET}>
          <legend className={LEGEND}>Effect</legend>
          {(["Allow", "Deny"] as const).map((e) => (
            <label key={e} className={LABEL}>
              <input
                type="radio"
                name="builder-effect"
                id={`builder-effect-${e}`}
                checked={effect === e}
                onChange={() => setEffect(e)}
              />
              {e}
            </label>
          ))}
        </fieldset>
        <fieldset className={FIELDSET}>
          <legend className={LEGEND}>Service</legend>
          <select
            id="builder-service"
            aria-label="Service"
            className="rounded border border-line bg-bg px-2 py-1"
            value={service}
            onChange={(e) => {
              const next = e.target.value as ServiceKey;
              setService(next);
              setPicked([SERVICES[next].actions[0][0]]);
            }}
          >
            {(Object.keys(SERVICES) as ServiceKey[]).map((k) => (
              <option key={k} value={k}>
                {SERVICES[k].name}
              </option>
            ))}
          </select>
        </fieldset>
        <fieldset className={FIELDSET}>
          <legend className={LEGEND}>Actions</legend>
          {svc.actions.map(([name]) => (
            <label key={name} className={LABEL}>
              <input
                type="checkbox"
                id={`builder-action-${name}`}
                checked={picked.includes(name)}
                onChange={() =>
                  setPicked((p) =>
                    p.includes(name)
                      ? p.filter((x) => x !== name)
                      : [...p, name],
                  )
                }
              />
              {name}
            </label>
          ))}
        </fieldset>
        <fieldset className={FIELDSET}>
          <legend className={LEGEND}>Resource</legend>
          <label className={LABEL}>
            <input
              type="radio"
              name="builder-resource"
              id="builder-resource-one"
              checked={!allResources}
              onChange={() => setAllResources(false)}
            />
            One specific resource
          </label>
          <label className={LABEL}>
            <input
              type="radio"
              name="builder-resource"
              id="builder-resource-all"
              checked={allResources}
              onChange={() => setAllResources(true)}
            />
            Everything (*)
          </label>
        </fieldset>
      </div>
      <div className="grid min-w-0 content-start gap-2.5">
        {actions.length === 0 ? (
          <>
            <pre>{"// pick at least one action"}</pre>
            <Note>A statement with no action matches nothing.</Note>
          </>
        ) : (
          <>
            <pre data-testid="builder-json">
              {JSON.stringify(policy, null, 2)}
            </pre>
            <Note>
              In plain English: whoever this is attached to{" "}
              <b>{effect === "Allow" ? "may" : "may never"}</b>{" "}
              {joinWords(actions.map(([, verb]) => verb))} on{" "}
              {allResources
                ? "every matching resource in the account"
                : svc.thing}
              .
              {effect === "Allow" && allResources && (
                <>
                  {" "}
                  Granting on <code>*</code> is rarely needed. Name the resource
                  when you can.
                </>
              )}
              {effect === "Deny" &&
                " Because this is a Deny, it wins over any Allow from any other policy."}
            </Note>
          </>
        )}
      </div>
    </div>
  );
}
