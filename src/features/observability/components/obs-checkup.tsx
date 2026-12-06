import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The app writes its log to a file inside the container",
    fix: "Log to stdout, as JSON",
    why: "Only what the container prints reaches CloudWatch Logs. A file inside a Fargate task is unreachable and is lost when the task stops. One JSON object per line makes the logs searchable by field.",
  },
  {
    issue: "No alarm watches the load balancer",
    fix: "Alarm on 5xx errors and unhealthy targets",
    why: "These two metrics are free and tell you that users are affected. Without an alarm, the first monitor is a customer.",
  },
  {
    issue: "Log groups are set to never expire",
    fix: "Set a retention period",
    why: "That is the default, and it means paying to store every line forever. Thirty or ninety days suits most application logs.",
  },
  {
    issue: "Container Insights is off for the production cluster",
    fix: "Turn on enhanced observability",
    why: "Without it you only see a service's average. One task leaking memory hides behind three healthy ones.",
  },
  {
    issue: "The EC2 instances run without the CloudWatch agent",
    fix: "Install the agent",
    why: "Memory and disk space are invisible from outside the operating system. A full disk is one of the commonest outages, and no built-in metric warns of it.",
  },
  {
    issue: "CloudTrail has no trail",
    fix: "Create a trail to S3",
    why: "The free event history is searchable for 90 days and then gone. Questions about a breach often reach further back than that.",
  },
];

export function ObsCheckup() {
  return <Checkup findings={FINDINGS} />;
}
