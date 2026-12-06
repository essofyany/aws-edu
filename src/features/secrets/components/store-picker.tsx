import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "A database password",
    use: "Secrets Manager",
    why: "It can rotate the password on a schedule and update the database to match, and it stores user name, password, host and port together as one JSON secret.",
  },
  {
    label: "A feature flag or a service URL",
    use: "Parameter Store, as a plain String",
    why: "It is configuration, not a secret. Standard parameters cost nothing, and you can change the value without building a new image.",
  },
  {
    label: "A third-party API key that rarely changes",
    use: "Parameter Store, as a SecureString",
    why: "Encrypted with KMS and guarded by IAM like a secret, with no monthly charge. You give up built-in rotation, which this key would not use anyway.",
  },
  {
    label: "A secret another AWS account must read",
    use: "Secrets Manager",
    why: "A resource policy on the secret can grant a role in the other account access, together with a key policy on a customer managed key.",
  },
  {
    label: "Dozens of settings for one service",
    use: "Parameter Store, under one path",
    why: "Name them `/acme/prod/api/…` and one IAM statement on that path covers them all. Chapter 07 shows how.",
  },
];

export function StorePicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
