"use client";

import { useState } from "react";
import { Chip, Note, Stamp } from "@/components/ui";
import {
  type Connection,
  type InboundRule,
  sgAllows,
} from "../lib/security-group";

type Target = "web" | "db";

interface ToggleRule extends InboundRule {
  id: string;
  target: Target;
  text: string;
  risky?: boolean;
}

const RULES: readonly ToggleRule[] = [
  {
    id: "web-https",
    target: "web",
    port: 443,
    source: { cidr: "0.0.0.0/0" },
    text: "HTTPS (443) from anywhere",
  },
  {
    id: "web-ssh-office",
    target: "web",
    port: 22,
    source: { cidr: "203.0.113.7/32" },
    text: "SSH (22) from the office, 203.0.113.7",
  },
  {
    id: "web-ssh-any",
    target: "web",
    port: 22,
    source: { cidr: "0.0.0.0/0" },
    text: "SSH (22) from anywhere",
    risky: true,
  },
  {
    id: "db-app",
    target: "db",
    port: 5432,
    source: { group: "sg-app" },
    text: "PostgreSQL (5432) from sg-app",
  },
  {
    id: "db-any",
    target: "db",
    port: 5432,
    source: { cidr: "0.0.0.0/0" },
    text: "PostgreSQL (5432) from anywhere",
    risky: true,
  },
];

const ATTEMPTS: readonly {
  id: string;
  text: string;
  target: Target;
  connection: Connection;
}[] = [
  {
    id: "visit",
    text: "A visitor opens the website",
    target: "web",
    connection: { port: 443, fromIp: "198.51.100.9" },
  },
  {
    id: "stranger-ssh",
    text: "A stranger tries SSH on the web server",
    target: "web",
    connection: { port: 22, fromIp: "198.51.100.9" },
  },
  {
    id: "office-ssh",
    text: "You SSH to the web server from the office",
    target: "web",
    connection: { port: 22, fromIp: "203.0.113.7" },
  },
  {
    id: "app-db",
    text: "The app server queries the database",
    target: "db",
    connection: { port: 5432, fromIp: "10.0.11.10", fromGroups: ["sg-app"] },
  },
  {
    id: "web-db",
    text: "The web server queries the database",
    target: "db",
    connection: { port: 5432, fromIp: "10.0.1.10", fromGroups: ["sg-web"] },
  },
];

const GROUPS: readonly { target: Target; title: string }[] = [
  { target: "web", title: "sg-web · inbound rules" },
  { target: "db", title: "sg-db · inbound rules" },
];

export function SgTester() {
  const [enabled, setEnabled] = useState<readonly string[]>([
    "web-https",
    "web-ssh-office",
    "db-app",
  ]);
  const [attemptId, setAttemptId] = useState("stranger-ssh");

  const attempt = ATTEMPTS.find((a) => a.id === attemptId) ?? ATTEMPTS[0];
  const active = RULES.filter(
    (r) => r.target === attempt.target && enabled.includes(r.id),
  );
  const matched = sgAllows(active, attempt.connection);
  const riskyOn = RULES.some((r) => r.risky && enabled.includes(r.id));

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor="sg-attempt">Connection attempt:</label>
        <select
          id="sg-attempt"
          className="max-w-full rounded border border-line bg-bg px-2 py-1"
          value={attemptId}
          onChange={(e) => setAttemptId(e.target.value)}
        >
          {ATTEMPTS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.text}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-[18px] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          {GROUPS.map((g) => (
            <fieldset key={g.target} className="grid gap-1.5">
              <legend className="mb-1.5 font-mono text-[12.5px] font-semibold text-mute uppercase">
                {g.title}
              </legend>
              {RULES.filter((r) => r.target === g.target).map((r) => (
                <label
                  key={r.id}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[14.5px] ${
                    r === matched
                      ? "border-allow bg-allow-soft"
                      : "border-line bg-bg"
                  }`}
                >
                  <input
                    type="checkbox"
                    id={`sg-rule-${r.id}`}
                    className="size-[18px]"
                    checked={enabled.includes(r.id)}
                    onChange={() =>
                      setEnabled((e) =>
                        e.includes(r.id)
                          ? e.filter((x) => x !== r.id)
                          : [...e, r.id],
                      )
                    }
                  />
                  <span>Allow {r.text}</span>
                  {r.risky && <Chip tone="deny">risky</Chip>}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="grid content-start gap-3.5">
          <p className="font-mono text-[13.5px] text-mute">
            from {attempt.connection.fromIp}
            {attempt.connection.fromGroups
              ? ` (${attempt.connection.fromGroups.join(", ")})`
              : ""}{" "}
            → sg-
            {attempt.target}, port {attempt.connection.port}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Stamp
              key={`${attemptId}-${enabled.join()}`}
              allowed={Boolean(matched)}
              small
              testId="sg-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              {matched ? (
                <>
                  <b className="text-ink">Rule matched:</b> allow {matched.text}
                  . The reply is let out automatically, because security groups
                  are stateful.
                </>
              ) : (
                <>
                  <b className="text-ink">No rule matches.</b> A security group
                  has no deny rules. Whatever is not allowed simply does not get
                  in.
                </>
              )}
            </p>
          </div>
          {riskyOn && (
            <Note>
              A rule open to 0.0.0.0/0 on SSH or a database port invites the
              whole internet to try passwords. Name a specific address or
              another security group instead.
            </Note>
          )}
        </div>
      </div>
    </>
  );
}
