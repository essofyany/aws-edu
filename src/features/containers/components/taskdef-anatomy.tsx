import { CodeAnatomy, type CodeLine } from "@/components/code-anatomy";

const LINES: readonly CodeLine[] = [
  { text: "{" },
  { text: '  "family": "acme-api",', field: "family" },
  { text: '  "requiresCompatibilities": ["FARGATE"],', field: "compat" },
  { text: '  "networkMode": "awsvpc",', field: "network" },
  { text: '  "cpu": "512",', field: "size" },
  { text: '  "memory": "1024",', field: "size" },
  {
    text: '  "runtimePlatform": { "cpuArchitecture": "ARM64" },',
    field: "platform",
  },
  {
    text: '  "executionRoleArn": "arn:aws:iam::123456789012:role/acme-api-execution",',
    field: "execution",
  },
  {
    text: '  "taskRoleArn": "arn:aws:iam::123456789012:role/acme-api-task",',
    field: "taskRole",
  },
  { text: '  "containerDefinitions": [' },
  { text: "    {" },
  { text: '      "name": "api",', field: "name" },
  {
    text: '      "image": "123456789012.dkr.ecr.eu-west-1.amazonaws.com/acme/api:1.4.2",',
    field: "image",
  },
  { text: '      "essential": true,', field: "essential" },
  {
    text: '      "portMappings": [{ "containerPort": 8080 }],',
    field: "ports",
  },
  {
    text: '      "environment": [{ "name": "NODE_ENV", "value": "production" }],',
    field: "env",
  },
  { text: '      "secrets": [', field: "secrets" },
  {
    text: '        { "name": "DB_PASSWORD", "valueFrom": "arn:aws:secretsmanager:…:secret:acme/db" }',
    field: "secrets",
  },
  { text: "      ],", field: "secrets" },
  {
    text: '      "logConfiguration": { "logDriver": "awslogs" },',
    field: "logs",
  },
  { text: '      "healthCheck": {', field: "health" },
  {
    text: '        "command": ["CMD-SHELL", "curl -f http://localhost:8080/health || exit 1"]',
    field: "health",
  },
  { text: "      }", field: "health" },
  { text: "    }" },
  { text: "  ]" },
  { text: "}" },
];

const EXPLAIN = {
  family: {
    title: "family",
    text: "The name of the task definition. Each time you register a change you get a new revision: `acme-api:1`, `acme-api:2`. Revisions are never edited, which is what makes rollbacks simple.",
  },
  compat: {
    title: "requiresCompatibilities",
    text: "Which kind of capacity the task may run on. `FARGATE` makes ECS check, at registration, that everything below is something Fargate supports.",
  },
  network: {
    title: "networkMode",
    text: "`awsvpc` gives every task its own network interface, private IP address and security group, as if it were a small server in your subnet. It is the only mode Fargate offers.",
  },
  size: {
    title: "cpu and memory",
    text: "The size of the whole task: 512 CPU units is half a vCPU, and memory is in MiB. On Fargate this is what you pay for, every second, whether the app uses it or not. Only certain pairs are allowed.",
  },
  platform: {
    title: "runtimePlatform",
    text: "The processor the task runs on: `X86_64` or `ARM64` (Graviton, usually cheaper). The image must be built for the same one.",
  },
  execution: {
    title: "executionRoleArn",
    text: "The role **ECS** uses before your code runs: pull the image from ECR, read the secrets named below, send logs to CloudWatch. Chapter 04 is about this role and the next one.",
  },
  taskRole: {
    title: "taskRoleArn",
    text: "The role **your application** uses while it runs. The AWS SDK inside the container picks up its temporary credentials automatically. No access keys in the image or the environment.",
  },
  name: {
    title: "name",
    text: "A label for this container inside the task. A task can hold several containers that start together and share the network, such as an app plus a log or proxy sidecar.",
  },
  image: {
    title: "image",
    text: "What to run: the repository address plus a tag or digest. Changing the image means registering a new revision and updating the service to use it. That is a deployment.",
  },
  essential: {
    title: "essential",
    text: "If an essential container stops, the whole task stops. Your main app should be essential. An optional sidecar might not be.",
  },
  ports: {
    title: "portMappings",
    text: "The port your app listens on inside the container. The load balancer sends traffic to the task's own IP address on this port.",
  },
  env: {
    title: "environment",
    text: "Plain configuration values. They are visible to anyone who can read the task definition, so never put passwords here.",
  },
  secrets: {
    title: "secrets",
    text: "A reference to a value in Secrets Manager or Parameter Store. ECS fetches it at start with the execution role and hands it to the container as an environment variable. The secret itself is never written in the task definition.",
  },
  logs: {
    title: "logConfiguration",
    text: "Where the container's output goes. With `awslogs`, everything your app prints ends up in CloudWatch Logs. Without this, a crashed task leaves no trace.",
  },
  health: {
    title: "healthCheck",
    text: "A command ECS runs inside the container to ask whether the app is well. This is separate from the load balancer's own check on the port, and a service can use both.",
  },
} as const;

export function TaskdefAnatomy() {
  return <CodeAnatomy lines={LINES} explain={EXPLAIN} initial="image" />;
}
