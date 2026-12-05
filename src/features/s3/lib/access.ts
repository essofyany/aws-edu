import type { Check } from "@/components/check-list";

export type Requester = "stranger" | "amina" | "youssef" | "presigned";

export interface BucketConfig {
  blockPublicAccess: boolean;
  /** Bucket policy statement: Allow s3:GetObject to Principal "*". */
  publicReadPolicy: boolean;
  presignExpired: boolean;
}

/** How a new bucket starts: private, with every public door blocked. */
export const DEFAULT_BUCKET: BucketConfig = {
  blockPublicAccess: true,
  publicReadPolicy: false,
  presignExpired: false,
};

export interface AccessResult {
  allowed: boolean;
  checks: Check[];
}

const isPublic = (c: BucketConfig) =>
  c.publicReadPolicy && !c.blockPublicAccess;

function publicChecks(c: BucketConfig): Check[] {
  const policy: Check = {
    id: "public-policy",
    question: "Does the bucket policy grant read access to everyone?",
    ok: c.publicReadPolicy,
    detail: c.publicReadPolicy
      ? 'Yes. A statement allows s3:GetObject for Principal "*".'
      : "No. Nothing grants anonymous access, so the request is refused.",
  };
  if (!policy.ok) return [policy];
  return [
    policy,
    {
      id: "block-public-access",
      question: "Is Block Public Access switched off?",
      ok: !c.blockPublicAccess,
      detail: c.blockPublicAccess
        ? "No. Block Public Access is on, and it overrides any policy that would make the bucket public."
        : "Yes. Nothing stands between the public policy and the internet.",
    },
  ];
}

function checksFor(c: BucketConfig, who: Requester): Check[] {
  switch (who) {
    case "stranger":
      return publicChecks(c);
    case "amina":
      return [
        {
          id: "grant",
          question: "Does anything grant her s3:GetObject?",
          ok: true,
          detail:
            "Yes. Her IAM policy allows it. Inside one account that is enough, and the public settings do not matter.",
        },
      ];
    case "youssef":
      return [
        {
          id: "grant",
          question: "Does anything grant him s3:GetObject?",
          ok: isPublic(c),
          detail: isPublic(c)
            ? "Yes, by accident: his own IAM policy says nothing, but the bucket is public, and everyone includes him."
            : "No. His IAM policy has no S3 permissions and the bucket policy does not name him. Implicit deny.",
        },
      ];
    case "presigned": {
      const expiry: Check = {
        id: "expiry",
        question: "Is the link still inside its time limit?",
        ok: !c.presignExpired,
        detail: c.presignExpired
          ? "No. The signature carries an expiry time, and it has passed."
          : "Yes. The signature in the link is valid for a few more minutes.",
      };
      if (!expiry.ok) return [expiry];
      return [
        expiry,
        {
          id: "signer",
          question: "Was it signed by someone who may read the object?",
          ok: true,
          detail:
            "Yes. The app's role signed it, and the link borrows that role's permission. Block Public Access does not apply.",
        },
      ];
    }
  }
}

export function evaluateAccess(
  config: BucketConfig,
  who: Requester,
): AccessResult {
  const checks = checksFor(config, who);
  return { allowed: checks.every((c) => c.ok), checks };
}
