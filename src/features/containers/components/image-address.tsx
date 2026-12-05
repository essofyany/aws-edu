import { type PartsExample, PartsExplorer } from "@/components/parts-explorer";

const ACCOUNT =
  "**Account ID.** Every account has its own private registry. This is the account that owns the image.";
const SERVICE = "**Service.** Fixed text: `dkr` is the Docker endpoint of ECR.";
const REGION =
  "**Region.** A registry is regional. Keep images in the same region as the tasks that pull them, so pulls are fast and free of transfer charges.";
const DOMAIN = "**AWS domain.** The same for every service.";
const REPO =
  "**Repository.** One repository per image. The slash is only part of the name, a common way to group repositories by team or product.";

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "By tag, the readable way",
    parts: [
      { text: "123456789012", explain: ACCOUNT },
      { text: "dkr.ecr", before: ".", explain: SERVICE },
      { text: "eu-west-1", before: ".", explain: REGION },
      { text: "amazonaws.com", before: ".", explain: DOMAIN },
      { text: "acme/api", before: "/", explain: REPO },
      {
        text: "1.4.2",
        before: ":",
        explain:
          "**Tag.** A label you choose for one image, usually a version or a Git commit. A tag is a pointer, and unless the repository is immutable it can be moved to another image.",
      },
    ],
  },
  {
    label: "By digest, the exact way",
    parts: [
      { text: "123456789012", explain: ACCOUNT },
      { text: "dkr.ecr", before: ".", explain: SERVICE },
      { text: "eu-west-1", before: ".", explain: REGION },
      { text: "amazonaws.com", before: ".", explain: DOMAIN },
      { text: "acme/api", before: "/", explain: REPO },
      {
        text: "sha256:4f8a91c2…",
        before: "@",
        explain:
          "**Digest.** A fingerprint of the image contents. It can never point at anything else, so a task definition that uses a digest always runs exactly the same bytes.",
      },
    ],
  },
];

export function ImageAddress() {
  return (
    <PartsExplorer id="image-address" examples={EXAMPLES} initialPart={5} />
  );
}
