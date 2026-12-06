import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "With OIDC, which AWS secret is stored in GitHub?",
    options: ["An access key", "The role's password", "None"],
    answer: 2,
    why: "The job proves who it is with a token GitHub signs, and AWS answers with credentials that expire. Only the role's ARN is in the workflow, and that is not a secret.",
  },
  {
    q: "A brand-new repository cannot assume a role whose trust policy says repo:acme/api:ref:refs/heads/main. Why?",
    options: [
      "New repositories cannot use OIDC",
      "Its token's subject includes numeric IDs",
      "The role's permissions are too narrow",
    ],
    answer: 1,
    why: "Repositories created after 15 July 2026 send repo:acme@1001/api@2002:… and a names-only condition no longer matches.",
  },
  {
    q: "What does the line permissions: id-token: write do?",
    options: [
      "Lets the job request an identity token from GitHub",
      "Lets the job write to AWS",
      "Lets the job change the repository",
    ],
    answer: 0,
    why: "It allows the job to ask GitHub for the signed token. What the job may do in AWS is decided by the role.",
  },
  {
    q: "All revisions use acme-api:latest. You roll back to the previous revision. What runs?",
    options: ["The previous code", "The newest code", "Nothing"],
    answer: 1,
    why: "The old revision says latest too, and latest points at the newest image. Tag images with the commit SHA.",
  },
  {
    q: "The new version crashes on start. The circuit breaker is on with rollback. What do users see?",
    options: [
      "An outage until someone reacts",
      "The old version throughout",
      "Errors on half the requests",
    ],
    answer: 1,
    why: "A rolling update keeps the old tasks until new ones are healthy. They never are, so the breaker ends the deployment and ECS returns to the last good revision.",
  },
  {
    q: "The deploy step fails with AccessDenied on iam:PassRole. What is missing?",
    options: [
      "Permission to hand the task its roles",
      "Permission to log in to ECR",
      "The trust policy",
    ],
    answer: 0,
    why: "Registering a task definition that names a task role and an execution role requires permission to pass those roles to ECS.",
  },
  {
    q: "Which change makes a Docker build faster on most commits?",
    options: [
      "Copying all files before installing dependencies",
      "Copying only the manifests, installing, then copying the rest",
      "Using a larger base image",
    ],
    answer: 1,
    why: "The install layer then depends only on the manifests, so a change to source code reuses it from the cache.",
  },
];

export function PipelineQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
