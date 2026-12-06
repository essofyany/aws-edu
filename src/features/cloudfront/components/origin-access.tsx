"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { type Access, type BucketSetup, s3Access } from "../lib/origin";

const REASON: Record<Access["reason"], string> = {
  public: "The bucket lets anyone read.",
  oac: "CloudFront signed the request and the bucket policy names this distribution.",
  unsigned:
    "CloudFront sent an ordinary anonymous request, and a private bucket refuses those: 403.",
  policy:
    "The request is signed, but the bucket policy does not allow this distribution: 403.",
  private: "The bucket is private: 403.",
};

export function OriginAccess() {
  const [setup, setSetup] = useState<BucketSetup>({
    bucketPublic: true,
    oac: false,
    policyAllowsDistribution: false,
  });
  const toggle = (key: keyof BucketSetup) =>
    setSetup({ ...setup, [key]: !setup[key] });
  const viaCloudFront = s3Access("cloudfront", setup);
  const direct = s3Access("direct", setup);
  const good = viaCloudFront.allowed && !direct.allowed;

  return (
    <>
      <div className="grid gap-1.5 text-[15px]">
        {(
          [
            [
              "bucketPublic",
              "The bucket is public",
              "anyone on the internet may read it",
            ],
            [
              "oac",
              "The origin uses origin access control",
              "CloudFront signs its requests to S3",
            ],
            [
              "policyAllowsDistribution",
              "The bucket policy allows this distribution",
              "the CloudFront service, for this distribution's ARN only",
            ],
          ] as const
        ).map(([key, label, note]) => (
          <label
            key={key}
            className="flex items-start gap-2.5 rounded-md border border-line bg-bg px-2.5 py-1.5"
          >
            <input
              type="checkbox"
              data-setting={key}
              className="mt-1 size-[17px] shrink-0"
              checked={setup[key]}
              onChange={() => toggle(key)}
            />
            <span>
              <b>{label}</b>
              <span className="block text-[13.5px] text-mute">{note}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="grid gap-2">
        {[
          {
            id: "cloudfront",
            url: "https://www.acme.example/logo.png",
            via: "through CloudFront",
            access: viaCloudFront,
            want: true,
          },
          {
            id: "direct",
            url: "https://acme-web.s3.eu-west-1.amazonaws.com/logo.png",
            via: "straight to the bucket",
            access: direct,
            want: false,
          },
        ].map((row) => (
          <div
            key={row.id}
            className={`grid gap-1 rounded-lg border border-l-[5px] px-3 py-2 ${
              row.access.allowed === row.want
                ? "border-allow bg-allow-soft"
                : "border-deny bg-deny-soft"
            }`}
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <b className="text-[15px]">A request {row.via}</b>
              <Chip tone={row.access.allowed === row.want ? "allow" : "deny"}>
                <span data-testid={`oa-${row.id}`}>
                  {row.access.allowed ? "200 OK" : "403 Forbidden"}
                </span>
              </Chip>
            </span>
            <code className="border-0 bg-transparent p-0 text-[12.5px] [overflow-wrap:anywhere]">
              {row.url}
            </code>
            <span className="text-[14px] text-mute">
              {REASON[row.access.reason]}
            </span>
          </div>
        ))}
      </div>
      <p className="text-[15.5px]" aria-live="polite">
        <b
          data-testid="oa-verdict"
          className={good ? "text-allow" : "text-deny"}
        >
          {good
            ? "Locked down: CloudFront is the only way in."
            : viaCloudFront.allowed
              ? "It works, but visitors can go around CloudFront."
              : "The site is down: CloudFront cannot read the bucket."}
        </b>{" "}
        <span className="text-mute">
          {good
            ? "Every request now passes through your cache, your HTTPS settings and any firewall rules."
            : viaCloudFront.allowed
              ? "Anyone with the bucket's address skips your cache and your rules, and you pay S3's transfer price for it."
              : "A private bucket needs both halves: CloudFront signing its requests, and a bucket policy that accepts them."}
        </span>
      </p>
    </>
  );
}
