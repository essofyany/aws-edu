import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue:
      "The database password sits in the task definition's environment block",
    fix: "Move it to the secrets block",
    why: "The environment block is clear text for anyone who can view the task definition. The secrets block holds only a reference.",
  },
  {
    issue: 'The execution role allows secretsmanager:* on "*"',
    fix: "Limit it to the secrets this task uses",
    why: "With a wildcard, one compromised task can read every secret in the account. Name the ARNs, and allow only GetSecretValue.",
  },
  {
    issue: "Production and development share one secret",
    fix: "Create one secret per environment",
    why: "Anyone with development access can otherwise read the production password. Separate names also make separate permissions possible.",
  },
  {
    issue: "The password has not changed since 2023",
    fix: "Turn on rotation",
    why: "Everyone who has ever seen it can still use it. Rotation limits how long a leaked value is worth anything.",
  },
  {
    issue: "The app prints its connection string at start-up",
    fix: "Remove the log line and rotate",
    why: "Logs are read by far more people than secrets are, and kept for a long time. Once printed, treat the value as leaked.",
  },
  {
    issue: "Nobody looks at who reads the secrets",
    fix: "Alert on unexpected reads",
    why: "CloudTrail already records every read. A rule that notifies you when an unfamiliar identity calls GetSecretValue turns that record into a tripwire.",
  },
];

export function SecretsCheckup() {
  return <Checkup findings={FINDINGS} />;
}
