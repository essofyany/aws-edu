"use client";

import { useState } from "react";
import { ACCOUNT_ID } from "../data/world";

const ACTORS = [
  { name: "App on EC2", note: "needs a report" },
  { name: "AWS STS", note: "hands out temporary keys" },
  { name: "S3 bucket", note: "acme-reports" },
] as const;

const STEPS = [
  {
    actor: 0,
    title: "The app has no keys",
    text: "Your app runs on an EC2 server and must read a report from S3. There is no access key in its code or its config. The server has a role attached instead, named ReportReader.",
    wire: "(nothing sent yet)",
  },
  {
    actor: 1,
    title: "It asks to assume the role",
    text: "The server calls the Security Token Service (STS) on the app's behalf and asks to become ReportReader.",
    wire: `sts:AssumeRole → arn:aws:iam::${ACCOUNT_ID}:role/ReportReader`,
  },
  {
    actor: 1,
    title: "STS checks the trust policy",
    text: "Is this caller allowed to wear this badge? The trust policy names ec2.amazonaws.com as a trusted principal, so the answer is yes.",
    wire: "Trust policy: Principal ec2.amazonaws.com → trusted ✓",
  },
  {
    actor: 0,
    title: "Temporary credentials come back",
    text: "STS returns three values. They work like an access key, but they expire by themselves (one hour by default).",
    wire: "AccessKeyId: ASIAEXAMPLE7TEMP0001 · SecretAccessKey: ••••••• · SessionToken: IQoJb3JpZ2luX2Vj… · Expires in 60:00",
  },
  {
    actor: 2,
    title: "The app calls S3 with them",
    text: "S3 runs the normal decision from chapter 05 against the role's permissions policy. s3:GetObject on acme-reports/* is allowed.",
    wire: "s3:GetObject arn:aws:s3:::acme-reports/q3.pdf → ALLOW",
  },
  {
    actor: 0,
    title: "The keys expire, and that is the point",
    text: "After an hour the credentials are useless. The server fetches fresh ones automatically. Nothing to rotate, and nothing permanent to steal.",
    wire: "Expired. A new set has already been issued.",
  },
] as const;

export function RoleWalkthrough() {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5">
        {ACTORS.map((a, i) => (
          <div
            key={a.name}
            className={`rounded-lg border-[1.5px] p-3 text-center motion-safe:transition-all duration-200 ${
              i === step.actor
                ? "-translate-y-[3px] border-accent bg-accent-soft"
                : "border-line bg-bg"
            }`}
          >
            <b className="block font-display">{a.name}</b>
            <span className="text-[13px] text-mute">{a.note}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <i
            key={s.title}
            className={`h-[5px] w-[26px] rounded-sm ${i <= index ? "bg-accent" : "bg-line"}`}
          />
        ))}
      </div>
      <div aria-live="polite">
        <h3 className="mb-1.5 text-[21px] font-bold">
          {index + 1}. {step.title}
        </h3>
        <p>{step.text}</p>
      </div>
      <div className="min-h-[3.4em] rounded-lg border border-dashed border-line bg-code px-3 py-2.5 font-mono text-[13.5px] font-medium break-words">
        {step.wire}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIndex(last ? 0 : index + 1)}
        >
          {last ? "Replay" : "Next step"}
        </button>
      </div>
    </>
  );
}
