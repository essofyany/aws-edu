import type { Check } from "@/components/check-list";

export interface BucketSetup {
  /** Block Public Access off and a policy that lets everyone read. */
  bucketPublic: boolean;
  /** Origin access control: CloudFront signs its requests to S3. */
  oac: boolean;
  /** The bucket policy allows the CloudFront service for this distribution. */
  policyAllowsDistribution: boolean;
}

export interface Access {
  allowed: boolean;
  reason: "public" | "oac" | "unsigned" | "policy" | "private";
}

/** Can a request read an object, coming through CloudFront or straight to the bucket's URL? */
export function s3Access(
  via: "cloudfront" | "direct",
  setup: BucketSetup,
): Access {
  if (setup.bucketPublic) return { allowed: true, reason: "public" };
  if (via === "direct") return { allowed: false, reason: "private" };
  if (!setup.oac) return { allowed: false, reason: "unsigned" };
  if (!setup.policyAllowsDistribution)
    return { allowed: false, reason: "policy" };
  return { allowed: true, reason: "oac" };
}

export interface DomainSetup {
  certRegion: string;
  certCoversName: boolean;
  /** The name is listed as an alternate domain name on the distribution. */
  alternateName: boolean;
  /** A DNS record points the name at the distribution. */
  dnsAlias: boolean;
}

/** The chain that must hold for https://www.acme.example to work, up to the first break. */
export function domainChecks(setup: DomainSetup): Check[] {
  const all: Check[] = [
    {
      id: "region",
      question: "Is the certificate in us-east-1?",
      ok: setup.certRegion === "us-east-1",
      detail:
        setup.certRegion === "us-east-1"
          ? "Yes. CloudFront is a global service and reads its certificates from N. Virginia only."
          : `No. It is in ${setup.certRegion}, so it does not appear in CloudFront's list. Request another in us-east-1. Your load balancer keeps its own certificate in its own Region.`,
    },
    {
      id: "covers",
      question: "Does the certificate cover www.acme.example?",
      ok: setup.certCoversName,
      detail: setup.certCoversName
        ? "Yes. The name, or a wildcard for it, is on the certificate."
        : "No. CloudFront refuses to attach a name that the certificate does not cover.",
    },
    {
      id: "alternate",
      question: "Is the name listed on the distribution?",
      ok: setup.alternateName,
      detail: setup.alternateName
        ? "Yes. It is an alternate domain name of the distribution."
        : "No. Requests for a name the distribution does not list are refused with a 403, even if DNS points at it.",
    },
    {
      id: "dns",
      question: "Does DNS point the name at the distribution?",
      ok: setup.dnsAlias,
      detail: setup.dnsAlias
        ? "Yes. A Route 53 alias record sends www.acme.example to d111abcdef8.cloudfront.net."
        : "No. Visitors still reach the old address, or nothing. Add an alias record to the distribution's domain name.",
    },
  ];
  const firstBreak = all.findIndex((check) => !check.ok);
  return firstBreak === -1 ? all : all.slice(0, firstBreak + 1);
}
