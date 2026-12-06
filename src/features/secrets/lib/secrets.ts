import type { Check } from "@/components/check-list";

export type PlaceId =
  | "code"
  | "image"
  | "env"
  | "chat"
  | "parameter"
  | "secret";

export interface Place {
  label: string;
  safe: boolean;
  seenBy: string;
  why: string;
}

const PLACES: Record<PlaceId, Place> = {
  code: {
    label: "written in the source code",
    safe: false,
    seenBy: "Everyone who can read the repository, now and in the future.",
    why: "Deleting the line does not help. The password stays in the Git history of every clone, so the only fix is to change the password itself.",
  },
  image: {
    label: "baked into the Docker image",
    safe: false,
    seenBy: "Anyone who can pull the image from the registry.",
    why: "Every layer of an image can be inspected, and the image is copied to each machine that runs it. A secret set with ENV or copied in by the Dockerfile travels with all of them.",
  },
  env: {
    label: "a plain environment variable in the task definition",
    safe: false,
    seenBy:
      "Anyone who may view the task definition in the console or through the API.",
    why: "The environment block is stored and shown as clear text. It is meant for settings such as NODE_ENV, not for passwords.",
  },
  chat: {
    label: "pasted in the team chat",
    safe: false,
    seenBy:
      "Everyone in the channel, the chat vendor, and anyone who searches the history later.",
    why: "Nothing records who copied it from there, and nothing can take it back.",
  },
  parameter: {
    label: "a SecureString in Parameter Store",
    safe: true,
    seenBy:
      "Only identities that IAM allows to read that parameter and to use its key.",
    why: "The value is encrypted with KMS, access is decided by IAM, and every read is recorded in CloudTrail.",
  },
  secret: {
    label: "a secret in Secrets Manager",
    safe: true,
    seenBy:
      "Only identities that IAM allows to read that secret and to use its key.",
    why: "Encrypted with KMS, access decided by IAM, every read recorded in CloudTrail, and the value can be rotated on a schedule.",
  },
};

export const PLACE_IDS = Object.keys(PLACES) as PlaceId[];

/** How exposed a password is when it lives in a given place. */
export function exposure(place: PlaceId): Place {
  return PLACES[place];
}

export interface AccessSetup {
  /** The role's IAM policy allows secretsmanager:GetSecretValue on this secret. */
  identityAllows: boolean;
  /** The secret is encrypted with a key you created, not the AWS managed one. */
  customerKey: boolean;
  /** The role may call kms:Decrypt on that key. */
  keyAllows: boolean;
  /** The secret's resource policy explicitly denies this role. */
  resourceDeny: boolean;
}

/** Whether a role can read a secret's value, as a chain of checks. */
export function canReadSecret(setup: AccessSetup): {
  allowed: boolean;
  checks: Check[];
} {
  const stages: Check[] = [
    {
      id: "deny",
      question: "Does the secret's own policy deny this role?",
      ok: !setup.resourceDeny,
      detail: setup.resourceDeny
        ? "Yes. A resource policy on the secret carries an explicit Deny, and a Deny beats every Allow."
        : "No. Nothing on the secret itself stands in the way.",
    },
    {
      id: "identity",
      question:
        "Does the role's IAM policy allow secretsmanager:GetSecretValue?",
      ok: setup.identityAllows,
      detail: setup.identityAllows
        ? "Yes, for this secret's ARN."
        : "No. Without that permission the request is refused with AccessDeniedException.",
    },
    {
      id: "key",
      question: "May the role use the key that encrypts the secret?",
      ok: !setup.customerKey || setup.keyAllows,
      detail: !setup.customerKey
        ? "Yes. The secret uses the AWS managed key, which comes with the permission to read the secret."
        : setup.keyAllows
          ? "Yes. The role has kms:Decrypt on the customer managed key."
          : "No. The secret uses a customer managed key, and the role lacks kms:Decrypt on it. This second permission is the one people forget.",
    },
  ];
  const checks: Check[] = [];
  for (const stage of stages) {
    checks.push(stage);
    if (!stage.ok) return { allowed: false, checks };
  }
  return { allowed: true, checks };
}

/** Versions of one secret held by the store and by two kinds of task. */
export interface DeliveryState {
  current: number;
  /** A task that got the value as an environment variable when it started. */
  injected: number;
  /** A task that reads the value with the SDK and caches it. */
  fetched: number;
}

export const INITIAL_DELIVERY: DeliveryState = {
  current: 1,
  injected: 1,
  fetched: 1,
};

export const rotate = (s: DeliveryState): DeliveryState => ({
  ...s,
  current: s.current + 1,
});
/** New tasks start, and ECS injects the value that is current at that moment. */
export const redeploy = (s: DeliveryState): DeliveryState => ({
  ...s,
  injected: s.current,
});
/** The app's cache expires and it asks Secrets Manager again. */
export const refresh = (s: DeliveryState): DeliveryState => ({
  ...s,
  fetched: s.current,
});
export const works = (
  s: DeliveryState,
  task: "injected" | "fetched",
): boolean => s[task] === s.current;

/** Parameters a policy resource such as /acme/prod/* gives access to. */
export function readableParams(
  policyPath: string,
  names: readonly string[],
): string[] {
  const source = policyPath
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  const pattern = new RegExp(`^${source}$`);
  return names.filter((name) => pattern.test(name));
}
