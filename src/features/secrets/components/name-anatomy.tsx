import { type PartsExample, PartsExplorer } from "@/components/parts-explorer";

const PREFIX =
  "**ARN prefix.** Service, region and account, as in every ARN. A secret lives in one region.";

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "A secret's ARN",
    parts: [
      {
        text: "arn:aws:secretsmanager:eu-west-1:123456789012:secret",
        explain: PREFIX,
      },
      {
        text: "acme/prod/db",
        before: ":",
        explain:
          "**Name.** You choose it. Slashes are only part of the name, but a naming scheme like company/environment/purpose makes IAM policies easy to write.",
      },
      {
        text: "AbCdEf",
        before: "-",
        explain:
          "**Random suffix.** Secrets Manager adds six characters. If you delete a secret and create one with the same name, the ARN differs, so old permissions do not silently carry over. In policies, write `acme/prod/db-*`.",
      },
    ],
  },
  {
    label: "One field of a JSON secret, in a task definition",
    parts: [
      {
        text: "arn:aws:secretsmanager:eu-west-1:123456789012:secret",
        explain: PREFIX,
      },
      {
        text: "acme/prod/db-AbCdEf",
        before: ":",
        explain:
          '**The secret.** Its value is a JSON document such as `{"username": "app", "password": "…", "host": "…"}`.',
      },
      {
        text: "password",
        before: ":",
        explain:
          "**JSON key.** ECS extracts just this field and puts it in the environment variable, so one secret can feed several variables.",
      },
      {
        text: "",
        before: ":",
        explain:
          "**Version stage.** Empty means AWSCURRENT, the value in force now.",
      },
      {
        text: "",
        before: ":",
        explain:
          "**Version ID.** Empty means: do not pin a specific version. Left empty almost always.",
      },
    ],
  },
  {
    label: "A parameter's name",
    parts: [
      {
        text: "acme",
        before: "/",
        explain:
          "**First level.** Usually the company or product. Parameter names are paths, and each level can be a boundary for permissions.",
      },
      {
        text: "prod",
        before: "/",
        explain:
          "**Environment.** Keeps production and development values apart under the same structure.",
      },
      {
        text: "api",
        before: "/",
        explain: "**Service.** The application that owns the setting.",
      },
      {
        text: "DB_HOST",
        before: "/",
        explain:
          "**The setting itself.** Often named exactly like the environment variable it becomes.",
      },
    ],
  },
];

export function NameAnatomy() {
  return <PartsExplorer id="secret-name" examples={EXAMPLES} initialPart={2} />;
}
