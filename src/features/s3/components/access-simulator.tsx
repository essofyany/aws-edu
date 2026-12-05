"use client";

import { useState } from "react";
import { CheckList } from "@/components/check-list";
import { Chip, Stamp } from "@/components/ui";
import {
  type BucketConfig,
  evaluateAccess,
  type Requester,
} from "../lib/access";
import { useS3Store } from "../store/s3-store";
import { HTTP_LABELS, REQUESTER_IDS, REQUESTERS } from "./requesters";

const SWITCHES: readonly {
  key: keyof BucketConfig;
  label: string;
  hint: string;
}[] = [
  {
    key: "blockPublicAccess",
    label: "Block Public Access",
    hint: "On by default for every new bucket",
  },
  {
    key: "publicReadPolicy",
    label: "Bucket policy: allow everyone to read",
    hint: 'Allow s3:GetObject for Principal "*"',
  },
  {
    key: "presignExpired",
    label: "The presigned link has expired",
    hint: "Its time limit has run out",
  },
];

export function AccessSimulator() {
  const bucket = useS3Store((s) => s.bucket);
  const toggle = useS3Store((s) => s.toggle);
  const reset = useS3Store((s) => s.reset);
  const [who, setWho] = useState<Requester>("stranger");
  const result = evaluateAccess(bucket, who);
  const exposed = bucket.publicReadPolicy && !bucket.blockPublicAccess;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor="access-who">Who is asking:</label>
        <select
          id="access-who"
          className="max-w-full rounded border border-line bg-bg px-2 py-1"
          value={who}
          onChange={(e) => setWho(e.target.value as Requester)}
        >
          {REQUESTER_IDS.map((id) => (
            <option key={id} value={id}>
              {REQUESTERS[id]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-[18px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid content-start gap-2">
          {SWITCHES.map((s) => (
            <label
              key={s.key}
              htmlFor={`bucket-${s.key}`}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 rounded-lg border border-line bg-bg px-[11px] py-[9px] text-[14.5px]"
            >
              <input
                type="checkbox"
                id={`bucket-${s.key}`}
                className="mt-[3px] size-[18px]"
                checked={bucket[s.key]}
                onChange={() => toggle(s.key)}
              />
              <span>
                <b>{s.label}</b>
                <small className="block font-mono text-[12.5px] text-mute">
                  {s.hint}
                </small>
              </span>
            </label>
          ))}
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" className="btn" onClick={reset}>
              Back to a new bucket
            </button>
            <span data-testid="bucket-exposure">
              <Chip tone={exposed ? "deny" : "allow"}>
                {exposed ? "bucket is public" : "bucket is private"}
              </Chip>
            </span>
          </div>
        </div>
        <div>
          <CheckList checks={result.checks} />
          <div className="mt-1.5 flex flex-wrap items-center gap-4 border-t border-dashed border-line pt-3.5">
            <Stamp
              key={`${who}-${JSON.stringify(bucket)}`}
              allowed={result.allowed}
              labels={HTTP_LABELS}
              small
              testId="access-stamp"
            />
            <p
              className="flex-[1_1_200px] text-[15px] text-mute"
              aria-live="polite"
            >
              {result.allowed
                ? "S3 returns the file."
                : "S3 answers 403 Forbidden and says nothing more, not even whether the file exists."}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
