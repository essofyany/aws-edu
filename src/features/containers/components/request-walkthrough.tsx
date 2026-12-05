import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "User", note: "the internet" },
  { name: "Load balancer", note: "public subnets" },
  { name: "ECS service", note: "the supervisor" },
  { name: "Task", note: "private subnet" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 3,
    title: "A new task gets its own address",
    text: "The service starts a task in a private subnet. In awsvpc mode the task gets its own network interface, private IP and security group, like a tiny server.",
    wire: "task 4f1c · eni-0b3d · 10.0.11.37 · sg-api",
  },
  {
    actor: 2,
    title: "The service registers it",
    text: "ECS adds the task's IP address and port to the load balancer's target group. You never maintain this list by hand.",
    wire: "register target 10.0.11.37:8080 → target group acme-api",
  },
  {
    actor: 1,
    title: "The load balancer checks its health",
    text: "It calls the health path every few seconds. Only after a run of good answers does the task start receiving traffic.",
    wire: "GET http://10.0.11.37:8080/health → 200 · target healthy",
  },
  {
    actor: 0,
    title: "A user sends a request",
    text: "The request reaches the load balancer's public address over HTTPS. The task itself has no public IP and is never exposed.",
    wire: "GET https://api.acme.example/orders",
  },
  {
    actor: 3,
    title: "The task answers, through its security group",
    text: "The load balancer picks a healthy target and forwards the request. The task's security group allows port 8080 only from the load balancer's security group.",
    wire: "sg-api inbound: 8080 from sg-alb ✓   →   200 OK",
  },
  {
    actor: 2,
    title: "When the task must go, it is drained first",
    text: "On a deployment or scale-in, ECS deregisters the task, the load balancer lets open requests finish, and only then does the container receive a stop signal with a grace period to shut down.",
    wire: "deregister 10.0.11.37 · draining · SIGTERM · stopped",
  },
];

export function RequestWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
