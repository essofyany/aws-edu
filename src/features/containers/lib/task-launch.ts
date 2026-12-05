import type { Check } from "@/components/check-list";

export interface TaskSetup {
  executionRole: boolean;
  registryReachable: boolean;
  imageExists: boolean;
  archMatches: boolean;
  processStaysUp: boolean;
  memoryEnough: boolean;
  healthy: boolean;
}

export type FaultId =
  | "role"
  | "network"
  | "image"
  | "arch"
  | "process"
  | "memory"
  | "health";

export const HEALTHY_SETUP: TaskSetup = {
  executionRole: true,
  registryReachable: true,
  imageExists: true,
  archMatches: true,
  processStaysUp: true,
  memoryEnough: true,
  healthy: true,
};

interface Stage {
  id: FaultId;
  flag: keyof TaskSetup;
  question: string;
  pass: string;
  fail: string;
  /** The stopped reason ECS shows for this failure. */
  error: string;
}

// In the order ECS meets them when it starts a task.
const STAGES: readonly Stage[] = [
  {
    id: "role",
    flag: "executionRole",
    question: "May ECS pull the image and write logs for you?",
    pass: "Yes. The task execution role allows it.",
    fail: "No. Without a task execution role that can read from ECR, the pull is refused.",
    error:
      "CannotPullContainerError: AccessDeniedException: not authorized to perform: ecr:GetAuthorizationToken",
  },
  {
    id: "network",
    flag: "registryReachable",
    question: "Can the task reach ECR over the network?",
    pass: "Yes, through a public IP, a NAT gateway or VPC endpoints.",
    fail: "No. The task sits in a private subnet with no way out, so the pull times out.",
    error:
      "CannotPullContainerError: failed to do request: dial tcp: i/o timeout",
  },
  {
    id: "image",
    flag: "imageExists",
    question: "Does the image and tag exist in the repository?",
    pass: "Yes. ECR finds the tag and hands over the layers.",
    fail: "No. The task definition names a tag that was never pushed.",
    error:
      "CannotPullContainerError: failed to resolve ref acme/api:1.4.3: not found",
  },
  {
    id: "arch",
    flag: "archMatches",
    question: "Was the image built for the CPU the task runs on?",
    pass: "Yes. Image and task agree, x86 or ARM.",
    fail: "No. An x86 image on an ARM task (or the reverse) cannot execute its first instruction.",
    error: "exec /usr/local/bin/api: exec format error",
  },
  {
    id: "process",
    flag: "processStaysUp",
    question: "Does the main process keep running?",
    pass: "Yes. The container's command starts and stays in the foreground.",
    fail: "No. The process exits, usually a crash or a missing environment variable, and the whole task stops with it.",
    error: "Essential container in task exited (exit code 1)",
  },
  {
    id: "memory",
    flag: "memoryEnough",
    question: "Does the app fit in the task's memory?",
    pass: "Yes. It stays below the limit set in the task definition.",
    fail: "No. The app grows past the limit and is killed on the spot.",
    error:
      "OutOfMemoryError: Container killed due to memory usage (exit code 137)",
  },
  {
    id: "health",
    flag: "healthy",
    question: "Does it pass the load balancer's health check?",
    pass: "Yes. The app answers on its port and the security group lets the load balancer in.",
    fail: "No. The check gets no good answer, so the service stops this task and starts another.",
    error: "Task failed ELB health checks in (target-group acme-api)",
  },
];

export interface LaunchResult {
  running: boolean;
  checks: Check[];
  error: string | null;
}

/** Walks the start-up of one task and stops at the first stage that fails. */
export function launchTask(setup: TaskSetup): LaunchResult {
  const checks: Check[] = [];
  for (const stage of STAGES) {
    const ok = setup[stage.flag];
    checks.push({
      id: stage.id,
      question: stage.question,
      ok,
      detail: ok ? stage.pass : stage.fail,
    });
    if (!ok) return { running: false, checks, error: stage.error };
  }
  return { running: true, checks, error: null };
}

/** A setup with exactly one thing wrong, or nothing wrong. */
export function setupWithFault(fault: FaultId | "none"): TaskSetup {
  const stage = STAGES.find((s) => s.id === fault);
  return stage ? { ...HEALTHY_SETUP, [stage.flag]: false } : HEALTHY_SETUP;
}
