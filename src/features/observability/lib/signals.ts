export type Service = "ec2" | "ecs" | "s3" | "elb" | "app" | "aws";

/**
 * default: there without doing anything.
 * switch:  available, but only after you turn something on or install an agent.
 * build:   only exists if your application emits it.
 * never:   AWS does not expose it at all.
 */
export type Visibility = "default" | "switch" | "build" | "never";

export interface Signal {
  id: string;
  service: Service;
  text: string;
  visibility: Visibility;
  how: string;
}

export const SERVICES: Record<Service, string> = {
  ec2: "EC2",
  ecs: "ECS and Fargate",
  s3: "S3",
  elb: "Load balancer",
  app: "Your app",
  aws: "AWS itself",
};

export const SIGNALS: readonly Signal[] = [
  {
    id: "ec2-cpu",
    service: "ec2",
    text: "CPU use and network traffic of an instance",
    visibility: "default",
    how: "Sent to CloudWatch every 5 minutes for free. Detailed monitoring makes it every minute, for a fee.",
  },
  {
    id: "ec2-status",
    service: "ec2",
    text: "Whether the instance and its host are reachable",
    visibility: "default",
    how: "Status checks run every minute and can trigger an automatic recovery.",
  },
  {
    id: "ec2-memory",
    service: "ec2",
    text: "Memory use of an instance",
    visibility: "switch",
    how: "AWS cannot see inside the operating system. Install the CloudWatch agent and it reports memory as a custom metric.",
  },
  {
    id: "ec2-disk",
    service: "ec2",
    text: "How full the disks are",
    visibility: "switch",
    how: "Also inside the operating system. The CloudWatch agent reports used and free space per disk.",
  },
  {
    id: "ec2-logs",
    service: "ec2",
    text: "Log files on the instance",
    visibility: "switch",
    how: "The CloudWatch agent ships the files you name to CloudWatch Logs. Without it they stay on the disk and die with the instance.",
  },
  {
    id: "ecs-service",
    service: "ecs",
    text: "Average CPU and memory of a service",
    visibility: "default",
    how: "Free metrics per service, averaged over all its tasks, every minute.",
  },
  {
    id: "ecs-task",
    service: "ecs",
    text: "CPU, memory and network of one task or container",
    visibility: "switch",
    how: "Turn on Container Insights with enhanced observability for the cluster. It is billed as custom metrics.",
  },
  {
    id: "ecs-stdout",
    service: "ecs",
    text: "What the container prints",
    visibility: "switch",
    how: "Only if the task definition sets a log configuration such as awslogs. Then stdout and stderr go to CloudWatch Logs.",
  },
  {
    id: "ecs-files",
    service: "ecs",
    text: "Logs the app writes to a file in the container",
    visibility: "build",
    how: "Nothing collects files inside a container, and they vanish with the task. Print to stdout instead, or add a log router sidecar that ships the file.",
  },
  {
    id: "ecs-stopped",
    service: "ecs",
    text: "Why a task stopped, a day later",
    visibility: "switch",
    how: "Stopped tasks stay in the console for about an hour. Turn on event capture to keep task events in CloudWatch Logs.",
  },
  {
    id: "ecs-shell",
    service: "ecs",
    text: "A look inside a running container",
    visibility: "switch",
    how: "Enable ECS Exec on the service and you get a shell through Systems Manager, with no SSH.",
  },
  {
    id: "fargate-host",
    service: "ecs",
    text: "The machine underneath a Fargate task",
    visibility: "never",
    how: "There is no host for you to reach: no SSH, no host metrics, no agents. That is the trade for not managing servers.",
  },
  {
    id: "s3-size",
    service: "s3",
    text: "Bucket size and number of objects",
    visibility: "default",
    how: "Free storage metrics, but reported only once a day.",
  },
  {
    id: "s3-requests",
    service: "s3",
    text: "Request counts, errors and latency of a bucket",
    visibility: "switch",
    how: "Turn on request metrics for the bucket or a prefix. They arrive every minute and are billed.",
  },
  {
    id: "s3-object-access",
    service: "s3",
    text: "Who read or wrote a particular object",
    visibility: "switch",
    how: "Not recorded by default. Turn on CloudTrail data events, or server access logging, for the bucket.",
  },
  {
    id: "s3-settings",
    service: "s3",
    text: "Who changed a bucket's policy or settings",
    visibility: "default",
    how: "Recorded by CloudTrail as a management event and searchable for 90 days.",
  },
  {
    id: "elb-metrics",
    service: "elb",
    text: "Request count, error codes, response time, healthy targets",
    visibility: "default",
    how: "Free metrics every minute. This is where most alarms for a web service should start.",
  },
  {
    id: "elb-requests",
    service: "elb",
    text: "Every single request: client, path, timing",
    visibility: "switch",
    how: "Turn on access logs. They are written to an S3 bucket a few minutes behind.",
  },
  {
    id: "app-business",
    service: "app",
    text: "Orders per minute, sign-ups, queue depth",
    visibility: "build",
    how: "AWS has no idea what an order is. Your code must publish custom metrics, for example by printing them in the embedded metric format.",
  },
  {
    id: "app-errors",
    service: "app",
    text: "Exceptions with their stack traces",
    visibility: "build",
    how: "They exist only if your app logs them. Log one structured JSON line per event so they can be searched and counted.",
  },
  {
    id: "app-trace",
    service: "app",
    text: "Where one slow request spent its time",
    visibility: "build",
    how: "Needs tracing: instrument the app with OpenTelemetry and view the traces in CloudWatch. The older X-Ray SDKs are being retired.",
  },
  {
    id: "app-user",
    service: "app",
    text: "What the user's browser experienced",
    visibility: "build",
    how: "Nothing server-side sees it. Use CloudWatch RUM in the page, or Synthetics canaries that visit the site on a schedule.",
  },
  {
    id: "aws-api",
    service: "aws",
    text: "Who called which AWS API, and when",
    visibility: "default",
    how: "CloudTrail keeps 90 days of management events for free. Create a trail to keep them longer in S3.",
  },
  {
    id: "aws-secret-reads",
    service: "aws",
    text: "Who read a secret",
    visibility: "default",
    how: "Each GetSecretValue call is a CloudTrail event. The value itself is never logged.",
  },
  {
    id: "aws-health",
    service: "aws",
    text: "AWS outages and maintenance that affect you",
    visibility: "default",
    how: "Shown in the AWS Health Dashboard for your account, and available as events.",
  },
  {
    id: "aws-internals",
    service: "aws",
    text: "AWS's own hardware, hypervisor and network",
    visibility: "never",
    how: "Outside your side of the shared responsibility line. You see its effects through status checks and the Health Dashboard, never the thing itself.",
  },
];

export function signalById(id: string): Signal {
  const signal = SIGNALS.find((s) => s.id === id);
  if (!signal) throw new Error(`Unknown signal: ${id}`);
  return signal;
}

export function signalsFor(service: Service): Signal[] {
  return SIGNALS.filter((s) => s.service === service);
}
