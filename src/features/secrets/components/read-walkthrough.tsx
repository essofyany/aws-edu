import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Your task", note: "with an IAM role" },
  { name: "Secrets Manager", note: "holds encrypted values" },
  { name: "KMS", note: "holds the key" },
  { name: "CloudTrail", note: "writes it down" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The task asks for the secret",
    text: "The request is signed with the role's temporary credentials and travels over HTTPS. No password is needed to fetch a password: the role is the identity.",
    wire: "GetSecretValue acme/prod/db · signed by role acme-api-task",
  },
  {
    actor: 1,
    title: "Secrets Manager checks permission",
    text: "The usual IAM decision: does the role's policy allow this action on this secret, and does the secret's own policy deny it?",
    wire: "secretsmanager:GetSecretValue on …:secret:acme/prod/db-AbCdEf → allowed",
  },
  {
    actor: 2,
    title: "KMS unlocks the data key",
    text: "The value is stored encrypted with a data key, and that data key is itself encrypted by a KMS key. Secrets Manager asks KMS to decrypt it, and KMS checks that this caller may use the key.",
    wire: "kms:Decrypt · key alias/acme-secrets → data key",
  },
  {
    actor: 1,
    title: "The value is decrypted and returned",
    text: "Secrets Manager decrypts the value in memory and sends it back over the encrypted connection. It is never stored in clear text anywhere.",
    wire: '{"username": "app", "password": "•••••••", "host": "db.acme.internal"}',
  },
  {
    actor: 3,
    title: "The read is recorded",
    text: "CloudTrail logs who asked, when, from where and for which secret. The value itself is left out, so the audit log is safe to read.",
    wire: "event GetSecretValue · acme-api-task · 10:02:11 · acme/prod/db",
  },
];

export function ReadWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
