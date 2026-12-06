import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Metric",
    tag: "A number over time",
    what: "One measurement, sampled again and again: CPU use, request count, error rate. Cheap to keep and quick to chart, but it only tells you how much, never why.",
    like: "The speedometer and fuel gauge on a dashboard.",
  },
  {
    name: "Log",
    tag: "A line of text",
    what: "A record of one thing that happened, written by your app or by AWS. CloudWatch Logs stores lines in log groups and lets you search them.",
    like: "The ship's logbook: every event, in order, in words.",
  },
  {
    name: "Log group",
    tag: "One app's logbook",
    what: "The container for the logs of one application or service. Retention and access are set here. Inside it, each task or instance writes its own log stream.",
    like: "One binder on the shelf, with a section per author.",
  },
  {
    name: "Alarm",
    tag: "A watcher",
    what: "A rule that watches one metric and changes state when it crosses a threshold for long enough. It can notify people or trigger scaling.",
    like: "A smoke detector: silent until it matters.",
  },
  {
    name: "Dashboard",
    tag: "The wall of charts",
    what: "A page of graphs you arrange yourself, so the handful of numbers that describe your system are in one place.",
    like: "The instrument panel in a cockpit.",
  },
  {
    name: "Logs Insights",
    tag: "Questions for logs",
    what: "A query language over log groups: filter lines, pull out fields, count and group them. It turns a pile of text into answers.",
    like: "A librarian who reads every page for you.",
  },
  {
    name: "Agent",
    tag: "Eyes on the inside",
    what: "A small program you install on an EC2 instance. It reports what AWS cannot see from outside: memory, disk space and log files.",
    like: "A thermometer placed inside the oven.",
  },
  {
    name: "Container Insights",
    tag: "Per-task detail",
    what: "An ECS cluster setting that adds metrics for every task and container, not only the average of a service.",
    like: "A reading for each cylinder instead of one for the whole engine.",
  },
  {
    name: "Trace",
    tag: "One request's journey",
    what: "A timed record of every hop one request made through your services. It shows where the time went. Your code has to produce it.",
    like: "A parcel's tracking history.",
  },
  {
    name: "CloudTrail",
    tag: "Who did what",
    what: "A separate service that records calls to the AWS API: who made them, when, and on what. It answers questions about changes, not about performance.",
    like: "The building's door-access log.",
  },
];

export function ObsBlocks() {
  return <BlockPicker blocks={BLOCKS} />;
}
