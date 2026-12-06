import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "An AWS access key and secret are stored as GitHub secrets",
    fix: "Log in with OIDC and a role",
    why: "A stored key works from anywhere, for ever, until someone remembers to rotate it. With OIDC there is no key to leak: each run gets credentials that expire within the hour.",
  },
  {
    issue: "The role's trust policy allows any branch of the repository",
    fix: "Pin the subject to main or to an environment",
    why: "With a wildcard, anyone who can push a branch can write a workflow that assumes the deploy role. Naming one branch or environment makes review the only way in.",
  },
  {
    issue: "Every image is pushed as acme-api:latest",
    fix: "Tag with the commit SHA and make tags immutable",
    why: "With one moving tag, every task definition revision points at the same image, so rolling back changes nothing and nobody can say which commit is running.",
  },
  {
    issue: "The service has no deployment circuit breaker",
    fix: "Turn the breaker on, with rollback",
    why: "Without it a broken release retries for ever. With it, ECS gives up after a set number of failed tasks and returns to the last version that worked.",
  },
  {
    issue: "The workflow ends as soon as the service is updated",
    fix: "Wait for the service to become stable",
    why: "Updating the service only starts a deployment. A run that does not wait turns green while the new tasks are still crashing, and the team finds out from users.",
  },
  {
    issue: "The deploy role has AdministratorAccess",
    fix: "Grant only the push and deploy actions",
    why: "The role is as powerful as the least careful change to a workflow file. A deploy needs about ten actions on one repository and one service.",
  },
];

export function PipelineCheckup() {
  return <Checkup findings={FINDINGS} />;
}
