import { type PartsExample, PartsExplorer } from "@/components/parts-explorer";

const BUCKET =
  "**Bucket.** The container. With the key, it identifies the object. This name is unique across all of AWS.";
const PREFIX =
  "**Prefix.** The first part of the key. It looks like two folders, but it is only text inside the object's name.";
const NAME =
  "**The rest of the key.** Prefix plus this make up the full key: `2026/q1/report.pdf`.";

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "S3 URI, used by the CLI and SDKs",
    parts: [
      {
        text: "s3://",
        explain:
          "**Scheme.** Tells AWS tools that this is an S3 location, not a web address.",
      },
      { text: "acme-reports", explain: BUCKET },
      { text: "2026/q1/", before: "/", explain: PREFIX },
      { text: "report.pdf", explain: NAME },
    ],
  },
  {
    label: "Web address, used by browsers",
    parts: [
      {
        text: "https://",
        explain:
          "**Protocol.** Every object can be reached over HTTPS, if the caller is allowed.",
      },
      { text: "acme-reports", explain: BUCKET },
      {
        text: "s3",
        before: ".",
        explain: "**Service.** Fixed text that says this host is S3.",
      },
      {
        text: "eu-west-1",
        before: ".",
        explain:
          "**Region.** Where the bucket was created. The data stays in this region unless you copy it elsewhere.",
      },
      {
        text: "amazonaws.com",
        before: ".",
        explain: "**AWS domain.** The same for every service.",
      },
      { text: "2026/q1/", before: "/", explain: PREFIX },
      { text: "report.pdf", explain: NAME },
    ],
  },
  {
    label: "ARN, used in policies",
    parts: [
      {
        text: "arn:aws:s3:::",
        explain:
          "**ARN prefix.** The three colons in a row are the empty region and account fields. A bucket ARN needs neither.",
      },
      { text: "acme-reports", explain: BUCKET },
      {
        text: "2026/q1/*",
        before: "/",
        explain:
          "**Key pattern.** In a policy you usually write a wildcard: `2026/q1/*` means every object whose key starts with that prefix.",
      },
    ],
  },
];

export function AddressExplorer() {
  return <PartsExplorer id="s3-address" examples={EXAMPLES} initialPart={1} />;
}
