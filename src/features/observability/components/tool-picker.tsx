import { type Situation, SituationPicker } from "@/components/situation-picker";

const QUESTIONS: readonly Situation[] = [
  {
    label: "Is the API slower than yesterday?",
    use: "a metric",
    why: "Compare the load balancer's response time over two days on one graph. Metrics are made for trends and comparisons.",
  },
  {
    label: "Why did this request fail?",
    use: "the logs",
    why: "Search the app's log group for the request ID or the error. Only a log line carries the message and the stack trace.",
  },
  {
    label: "Which service made it slow?",
    use: "a trace",
    why: "A trace splits one request's time across the services it touched. Without tracing in your code, you are left guessing from logs.",
  },
  {
    label: "Who changed the security group?",
    use: "CloudTrail",
    why: "Changes to AWS resources are API calls, and CloudTrail records each with the identity that made it.",
  },
  {
    label: "Wake me when errors spike",
    use: "an alarm",
    why: "An alarm on the load balancer's 5xx count, sent to a notification topic. Nobody should have to watch a dashboard.",
  },
  {
    label: "Is the site reachable from outside?",
    use: "a Synthetics canary",
    why: "A script that visits your site on a schedule from AWS's side. Everything else here only sees traffic that already arrived.",
  },
];

export function ToolPicker() {
  return <SituationPicker situations={QUESTIONS} initial={1} />;
}
