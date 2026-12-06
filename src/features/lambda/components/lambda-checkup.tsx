import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The database connection is opened inside the handler",
    fix: "Open it once, outside the handler",
    why: "Code outside the handler runs once per environment and is reused. Inside, every call pays for a new connection and the database sees a storm of them.",
  },
  {
    issue: "S3 events that fail three times disappear",
    fix: "Add an on-failure destination",
    why: "An asynchronous event is retried twice and then discarded. A destination queue keeps the failed event and its error so you can fix and replay it.",
  },
  {
    issue: "One bad message makes the whole SQS batch retry",
    fix: "Report failed items one by one",
    why: "By default a thrown error fails all ten messages, including the nine that worked. Returning the failed IDs retries only those.",
  },
  {
    issue:
      "The function's timeout is longer than the queue's visibility timeout",
    fix: "Make the visibility timeout several times the function timeout",
    why: "Otherwise a message becomes visible again while the function is still working on it and is processed twice. This matters more now that a function can run for 30 minutes.",
  },
  {
    issue: "A traffic spike opens 800 connections to the database",
    fix: "Set reserved concurrency",
    why: "Every environment holds its own connection. A cap on concurrency is a cap on connections, and excess events wait in the queue until there is room.",
  },
  {
    issue: "The execution role allows every action on every resource",
    fix: "Allow only what the code uses",
    why: "The function needs to read one queue, read one database secret and write its logs. Anything more is what a bug or a stolen dependency could use.",
  },
];

export function LambdaCheckup() {
  return <Checkup findings={FINDINGS} />;
}
