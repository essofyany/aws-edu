"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";
import { ACCOUNT_ID } from "../data/world";

type ArnParts = readonly [string, string, string, string, string, string];

const EXAMPLES: readonly { label: string; parts: ArnParts }[] = [
  {
    label: "An IAM user",
    parts: ["arn", "aws", "iam", "", ACCOUNT_ID, "user/amina"],
  },
  {
    label: "An IAM role",
    parts: ["arn", "aws", "iam", "", ACCOUNT_ID, "role/ReportReader"],
  },
  {
    label: "A customer managed policy",
    parts: ["arn", "aws", "iam", "", ACCOUNT_ID, "policy/ReadReports"],
  },
  {
    label: "An S3 bucket object",
    parts: ["arn", "aws", "s3", "", "", "acme-reports/q3.pdf"],
  },
  {
    label: "An EC2 instance",
    parts: ["arn", "aws", "ec2", "eu-west-1", ACCOUNT_ID, "instance/i-0abc123"],
  },
];

const EXPLAIN: readonly ((part: string) => string)[] = [
  () => "**Prefix.** Every ARN starts with the letters arn.",
  () =>
    "**Partition.** Which group of AWS regions. Almost always aws. China and GovCloud use their own.",
  (p) => `**Service.** Which AWS service owns the resource. Here: ${p}.`,
  (p) =>
    p
      ? `**Region.** Where the resource lives: ${p}.`
      : "**Region.** Empty here, because this service is global: the resource does not live in any one region.",
  (p) =>
    p
      ? `**Account ID.** The 12-digit account that owns the resource: ${p}.`
      : "**Account ID.** Empty here. S3 bucket names are unique across all of AWS, so the account is not needed.",
  (p) =>
    `**Resource.** The type and name of the thing itself: ${p}. In policies you can use a wildcard here, such as \`${p.split("/")[0]}/*\`.`,
];

export function ArnExplorer() {
  const [example, setExample] = useState(0);
  const [part, setPart] = useState(5);
  const { parts } = EXAMPLES[example];

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor="arn-example">Example:</label>
        <select
          id="arn-example"
          className="rounded border border-line bg-bg px-2 py-1"
          value={example}
          onChange={(e) => setExample(Number(e.target.value))}
        >
          {EXAMPLES.map((ex, i) => (
            <option key={ex.label} value={i}>
              {ex.label}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto">
        <div className="flex flex-wrap gap-0.5 font-mono text-[clamp(13px,1.9vw,17px)] font-medium">
          {parts.map((p, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: ARN segments are positional
            <span key={i} className="flex gap-0.5">
              {i > 0 && <span className="self-center text-mute">:</span>}
              <button
                type="button"
                aria-pressed={i === part}
                aria-label={p || "empty segment"}
                onClick={() => setPart(i)}
                className={`min-w-6 cursor-pointer rounded-t-[5px] border-b-[3px] px-1.5 py-2 ${
                  i === part
                    ? "border-accent bg-accent-soft"
                    : "border-line bg-code"
                }`}
              >
                {p || " "}
              </button>
            </span>
          ))}
        </div>
      </div>
      <p className="min-h-[3.2em]">
        <Rich text={EXPLAIN[part](parts[part])} />
      </p>
    </>
  );
}
