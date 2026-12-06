import {
  type Part,
  type PartsExample,
  PartsExplorer,
} from "@/components/parts-explorer";

const GAP = " · ";
const period: Part = {
  text: "60 s",
  before: GAP,
  explain:
    "**Period.** The width of each bucket. Every point on the graph summarises one period. One minute is the finest that most AWS metrics offer.",
};

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "CPU of an ECS service",
    parts: [
      {
        text: "AWS/ECS",
        explain:
          "**Namespace.** A folder for metrics. Each AWS service publishes into its own, and yours go into one you name.",
      },
      {
        text: "CPUUtilization",
        before: GAP,
        explain:
          "**Metric name.** What is being measured: here, CPU in use as a percentage of what the tasks reserved.",
      },
      {
        text: "ClusterName=acme, ServiceName=api",
        before: GAP,
        explain:
          "**Dimensions.** Labels that say which thing this series belongs to. A different service is a different series. There is no dimension for a single task here, which is why per-task numbers need Container Insights.",
      },
      {
        text: "Average",
        before: GAP,
        explain:
          "**Statistic.** How the samples in one period are boiled down to one number. Average, maximum, sum and percentiles tell very different stories.",
      },
      period,
    ],
  },
  {
    label: "Response time at the load balancer",
    parts: [
      {
        text: "AWS/ApplicationELB",
        explain:
          "**Namespace.** Everything the Application Load Balancer reports.",
      },
      {
        text: "TargetResponseTime",
        before: GAP,
        explain:
          "**Metric name.** Seconds between the load balancer sending a request to a task and getting the answer.",
      },
      {
        text: "LoadBalancer=app/acme-alb/50dc6c49",
        before: GAP,
        explain:
          "**Dimension.** Which load balancer. Add TargetGroup to narrow it to one service.",
      },
      {
        text: "p99",
        before: GAP,
        explain:
          "**Statistic.** The 99th percentile: 99 of 100 requests were faster than this. For latency, always look at a percentile, not the average.",
      },
      period,
    ],
  },
  {
    label: "A metric of your own",
    parts: [
      {
        text: "Acme/Shop",
        explain:
          "**Namespace.** Your own. Anything not starting with AWS/ is a custom metric, billed per series.",
      },
      {
        text: "OrdersPlaced",
        before: GAP,
        explain:
          "**Metric name.** Something only your code knows. AWS cannot measure it for you.",
      },
      {
        text: "Environment=prod",
        before: GAP,
        explain:
          "**Dimension.** Keep these few and low in variety. A dimension holding a user ID would create one billed series per user.",
      },
      {
        text: "Sum",
        before: GAP,
        explain:
          "**Statistic.** For a counter, sum is the one that makes sense: orders in each minute.",
      },
      period,
    ],
  },
];

export function MetricAnatomy() {
  return <PartsExplorer id="metric" examples={EXAMPLES} initialPart={2} />;
}
