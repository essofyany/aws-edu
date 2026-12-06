import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Secret",
    tag: "A guarded value",
    what: "An entry in Secrets Manager: a password, API key or a small JSON document with several fields, encrypted and readable only through IAM.",
    like: "A safe-deposit box at the bank.",
  },
  {
    name: "Parameter",
    tag: "A named setting",
    what: "An entry in Systems Manager Parameter Store. It can hold ordinary configuration as plain text, or a secret as an encrypted SecureString.",
    like: "A labelled drawer in the office cabinet, some of them locked.",
  },
  {
    name: "KMS key",
    tag: "The lock",
    what: "A key in the Key Management Service that encrypts secrets and SecureStrings. The key never leaves KMS, and using it is itself a permission.",
    like: "The master key that stays in the bank's vault. You ask the bank to turn it.",
  },
  {
    name: "Version",
    tag: "One value in time",
    what: "Each change to a secret creates a new version. Labels mark which one is in force: AWSCURRENT for now, AWSPREVIOUS for the one before.",
    like: "Today's door code and yesterday's, both written down.",
  },
  {
    name: "Rotation",
    tag: "Changing it on schedule",
    what: "Secrets Manager can replace a secret's value automatically, for example every 30 days, and update the database to match.",
    like: "Changing the locks every month without anyone having to remember.",
  },
  {
    name: "Execution role",
    tag: "Fetches at start",
    what: "The role ECS uses to read the secrets named in a task definition and place them in the container before your code runs.",
    like: "The courier who collects the key and leaves it on your desk.",
  },
  {
    name: "Task role",
    tag: "Fetches while running",
    what: "The role your own code uses when it asks Secrets Manager or Parameter Store for a value with the SDK.",
    like: "Walking to the safe yourself, with your own badge.",
  },
  {
    name: "Resource policy",
    tag: "Rules on the secret",
    what: "A policy attached to the secret itself. It can share the secret with another account or deny everyone but a few roles.",
    like: "A note on the box: only these people, whatever their badges say.",
  },
  {
    name: "CloudTrail",
    tag: "The visitor log",
    what: "Every read of a secret or parameter is recorded: who, when, which one. Never the value.",
    like: "The sign-in sheet at the vault door.",
  },
];

export function SecretBlocks() {
  return <BlockPicker blocks={BLOCKS} />;
}
