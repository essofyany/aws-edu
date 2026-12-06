export type StageId =
  | "test"
  | "login"
  | "build"
  | "register"
  | "deploy"
  | "verify";
export type StageStatus = "passed" | "failed" | "skipped";
export type Outcome =
  | "deployed"
  | "tested-only"
  | "stopped"
  | "denied"
  | "rolled-back"
  | "stuck";

export interface PipelineInput {
  event: "push" | "pull_request";
  branch: string;
  testsPass: boolean;
  /** Does the role's trust policy match this job's token? */
  trustMatches: boolean;
  newVersionHealthy: boolean;
  circuitBreaker: boolean;
}

export const STAGES: readonly { id: StageId; name: string }[] = [
  { id: "test", name: "Test" },
  { id: "login", name: "Log in to AWS" },
  { id: "build", name: "Build and push" },
  { id: "register", name: "New revision" },
  { id: "deploy", name: "Update service" },
  { id: "verify", name: "Healthy?" },
];

/** One run of the workflow: every stage's status, and how it ends. */
export function runPipeline(input: PipelineInput): {
  stages: { id: StageId; status: StageStatus }[];
  outcome: Outcome;
} {
  // Stages run in order; the first failure skips everything after it.
  const upTo = (failedAt: StageId | null, lastRun: StageId) => {
    const last = STAGES.findIndex((s) => s.id === lastRun);
    return STAGES.map((stage, i) => ({
      id: stage.id,
      status: (i > last
        ? "skipped"
        : stage.id === failedAt
          ? "failed"
          : "passed") as StageStatus,
    }));
  };

  if (!input.testsPass)
    return { stages: upTo("test", "test"), outcome: "stopped" };
  if (input.event === "pull_request" || input.branch !== "main") {
    return { stages: upTo(null, "test"), outcome: "tested-only" };
  }
  if (!input.trustMatches)
    return { stages: upTo("login", "login"), outcome: "denied" };
  if (input.newVersionHealthy)
    return { stages: upTo(null, "verify"), outcome: "deployed" };
  return {
    stages: upTo("verify", "verify"),
    outcome: input.circuitBreaker ? "rolled-back" : "stuck",
  };
}
