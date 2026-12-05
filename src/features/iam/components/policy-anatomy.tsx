"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";

type Field =
  | "Version"
  | "Statement"
  | "Sid"
  | "Effect"
  | "Action"
  | "Resource"
  | "Condition";

const LINES: readonly { text: string; field?: Field }[] = [
  { text: "{" },
  { text: '  "Version": "2012-10-17",', field: "Version" },
  { text: '  "Statement": [', field: "Statement" },
  { text: "    {" },
  { text: '      "Sid": "ReadReports",', field: "Sid" },
  { text: '      "Effect": "Allow",', field: "Effect" },
  {
    text: '      "Action": ["s3:GetObject", "s3:ListBucket"],',
    field: "Action",
  },
  { text: '      "Resource": [', field: "Resource" },
  { text: '        "arn:aws:s3:::acme-reports",', field: "Resource" },
  { text: '        "arn:aws:s3:::acme-reports/*"', field: "Resource" },
  { text: "      ],", field: "Resource" },
  { text: '      "Condition": {', field: "Condition" },
  {
    text: '        "Bool": { "aws:MultiFactorAuthPresent": "true" }',
    field: "Condition",
  },
  { text: "      }", field: "Condition" },
  { text: "    }" },
  { text: "  ]" },
  { text: "}" },
];

const EXPLAIN: Record<Field, string> = {
  Version:
    "The version of the policy language, not of your policy. Always write `2012-10-17`. It is a fixed date, and you never change it.",
  Statement:
    "The list of rules. A policy can hold many statements, and each one is judged separately.",
  Sid: "An optional label (statement ID) so humans can tell statements apart. AWS ignores its meaning.",
  Effect:
    "Either `Allow` or `Deny`. There is no third option. Anything not allowed is denied anyway, so you write Deny only to override an Allow that exists somewhere else.",
  Action:
    "What may be done, written as `service:Operation`. Wildcards work: `s3:Get*` covers every S3 action that starts with Get, and `*` means every action in AWS.",
  Resource:
    "Which things the actions apply to, as ARNs. Here, the bucket itself (needed for listing) and every object inside it (needed for reading).",
  Condition:
    "Optional extra requirements. The statement only applies when they are true. This one requires that the person signed in with MFA. Other common conditions: source IP address, time, or tags.",
};

export function PolicyAnatomy() {
  const [field, setField] = useState<Field>("Effect");
  const line =
    "block w-full px-3.5 text-left font-mono text-sm leading-[1.75] whitespace-pre";

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="overflow-x-auto rounded-lg border border-line bg-code py-2.5">
        {LINES.map((l, i) =>
          l.field ? (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: static list of code lines
              key={i}
              type="button"
              aria-pressed={l.field === field}
              onClick={() => l.field && setField(l.field)}
              className={`${line} cursor-pointer hover:bg-accent-soft ${
                l.field === field
                  ? "bg-accent-soft font-semibold shadow-[inset_3px_0_0_var(--accent)]"
                  : ""
              }`}
            >
              {l.text}
            </button>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: static list of code lines
            <span key={i} className={line}>
              {l.text}
            </span>
          ),
        )}
      </div>
      <div className="grid content-start gap-2 text-[15.5px]">
        <h4 className="text-[19px] font-bold">{field}</h4>
        <p>
          <Rich text={EXPLAIN[field]} />
        </p>
        <p className="text-mute">
          Read the whole statement as a sentence: allow reading and listing, on
          the acme-reports bucket, if the person used MFA.
        </p>
      </div>
    </div>
  );
}
