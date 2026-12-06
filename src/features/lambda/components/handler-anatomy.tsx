import { CodeAnatomy, type CodeLine } from "@/components/code-anatomy";

const LINES: readonly CodeLine[] = [
  {
    text: 'import type { SQSBatchResponse, SQSEvent } from "aws-lambda";',
    field: "types",
  },
  { text: 'import { MongoClient } from "mongodb";', field: "types" },
  { text: "" },
  {
    text: 'const client = new MongoClient(process.env.MONGO_URL ?? "");',
    field: "init",
  },
  { text: "" },
  { text: "export const handler = async (", field: "handler" },
  { text: "  event: SQSEvent,", field: "event" },
  { text: "): Promise<SQSBatchResponse> => {", field: "handler" },
  {
    text: "  const failed: { itemIdentifier: string }[] = [];",
    field: "failures",
  },
  { text: "  for (const record of event.Records) {", field: "event" },
  { text: "    try {", field: "work" },
  { text: "      const order = JSON.parse(record.body);", field: "work" },
  { text: '      await client.db("acme").collection("orders")', field: "work" },
  {
    text: "        .updateOne({ _id: order.id }, { $set: order }, { upsert: true });",
    field: "work",
  },
  { text: "    } catch {", field: "failures" },
  {
    text: "      failed.push({ itemIdentifier: record.messageId });",
    field: "failures",
  },
  { text: "    }", field: "failures" },
  { text: "  }" },
  { text: "  return { batchItemFailures: failed };", field: "failures" },
  { text: "};" },
];

const EXPLAIN = {
  types: {
    title: "Imports",
    text: "The types describe the event's shape, so the compiler knows what `event.Records` contains. Your dependencies are bundled with the code when you deploy.",
  },
  init: {
    title: "Code outside the handler",
    text: "This runs once, when a new environment starts, and the result is kept for every later call on that environment. Open database connections here. Opening one inside the handler would reconnect on every single message.",
  },
  handler: {
    title: "The handler",
    text: "The function Lambda calls. It is `async`, takes the event and returns a result. There is no server, no port and no loop: Lambda does the listening.",
  },
  event: {
    title: "The event",
    text: "For an SQS trigger the event is a batch of messages, up to ten by default. Lambda fetched them from the queue for you. Each record's `body` is the text that was sent.",
  },
  work: {
    title: "The work",
    text: "An upsert keyed on the order's ID. Run it twice with the same message and the result is the same, which matters because a queue can deliver a message twice.",
  },
  failures: {
    title: "Reporting failures one by one",
    text: "Without this, one bad message fails the whole batch and all ten are retried. Returning the IDs of the failed ones tells Lambda to delete the rest and retry only those. It must be switched on for the trigger.",
  },
} as const;

export function HandlerAnatomy() {
  return <CodeAnatomy lines={LINES} explain={EXPLAIN} initial="init" />;
}
