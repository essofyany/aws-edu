import { globMatch } from "@/features/iam/lib/policy-engine";

export type StepId = "login" | "push" | "register" | "update" | "wait";

export const STEPS: readonly {
  id: StepId;
  name: string;
  needs: readonly string[];
}[] = [
  { id: "login", name: "Log in to ECR", needs: ["ecr:GetAuthorizationToken"] },
  {
    id: "push",
    name: "Push the image",
    needs: [
      "ecr:BatchCheckLayerAvailability",
      "ecr:InitiateLayerUpload",
      "ecr:UploadLayerPart",
      "ecr:CompleteLayerUpload",
      "ecr:PutImage",
    ],
  },
  {
    id: "register",
    name: "Register the task definition",
    needs: ["ecs:RegisterTaskDefinition", "iam:PassRole"],
  },
  { id: "update", name: "Update the service", needs: ["ecs:UpdateService"] },
  {
    id: "wait",
    name: "Wait for it to settle",
    needs: ["ecs:DescribeServices"],
  },
];

/** Exactly what a deploy to ECS needs, and no more. */
export const LEAST_PRIVILEGE: readonly string[] = STEPS.flatMap(
  (step) => step.needs,
);

export interface Audit {
  steps: { id: StepId; ok: boolean; missing: string[] }[];
  /** The first step that fails, which is where the pipeline stops. */
  blockedAt: StepId | null;
  /** Grants that go beyond the listed actions: wildcards and unrelated actions. */
  excess: string[];
}

export function audit(granted: readonly string[]): Audit {
  const has = (action: string) =>
    granted.some((pattern) => globMatch(pattern, action));
  const steps = STEPS.map((step) => {
    const missing = step.needs.filter((action) => !has(action));
    return { id: step.id, ok: missing.length === 0, missing };
  });
  return {
    steps,
    blockedAt: steps.find((step) => !step.ok)?.id ?? null,
    excess: granted.filter((grant) => !LEAST_PRIVILEGE.includes(grant)),
  };
}
