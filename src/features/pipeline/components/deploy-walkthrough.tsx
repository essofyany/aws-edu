import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Workflow", note: "on the runner" },
  { name: "ECR", note: "image registry" },
  { name: "ECS", note: "service acme-api" },
  { name: "Load balancer", note: "target group" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 1,
    title: "The image is in the registry",
    text: "The build pushed an image tagged with the commit SHA. Nothing is running it yet. Pushing an image deploys nothing.",
    wire: "acme-api:e4f5a6b  pushed",
  },
  {
    actor: 0,
    title: "A new task definition is written",
    text: "The workflow takes the task definition file from the repository and changes one field, the image. CPU, memory, roles, secrets and ports stay as they are in the file.",
    wire: '"image": "123456789012.dkr.ecr.eu-west-1.amazonaws.com/acme-api:e4f5a6b"',
  },
  {
    actor: 2,
    title: "It is registered as a new revision",
    text: "ECS stores it as the next number. Revision 42 is untouched and can be used again at any time. This is what makes a rollback possible.",
    wire: "RegisterTaskDefinition → acme-api:43",
  },
  {
    actor: 2,
    title: "The service is pointed at it",
    text: "One call changes which revision the service should run. ECS starts a deployment: new tasks from revision 43 are started next to the old ones from 42.",
    wire: "UpdateService  taskDefinition=acme-api:43",
  },
  {
    actor: 3,
    title: "The new tasks prove themselves",
    text: "Each new task is registered with the load balancer and must pass its health checks before it receives traffic. Until then users are served by the old tasks only.",
    wire: "GET /health → 200  (target healthy)",
  },
  {
    actor: 2,
    title: "The old tasks are retired",
    text: "For every new task that is healthy, an old one is drained and stopped. When none are left, the deployment is complete and the workflow, which was waiting, turns green.",
    wire: "deployment COMPLETED · running: 2 × acme-api:43",
  },
];

export function DeployWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
