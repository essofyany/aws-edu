import { CodeAnatomy, type CodeLine } from "@/components/code-anatomy";

const LINES: readonly CodeLine[] = [
  { text: "{" },
  { text: '  "version": "0",', field: "envelope" },
  { text: '  "id": "3f6f1c9a-…",', field: "envelope" },
  { text: '  "source": "aws.ecs",', field: "source" },
  { text: '  "detail-type": "ECS Task State Change",', field: "detailType" },
  { text: '  "account": "123456789012",', field: "where" },
  { text: '  "region": "eu-west-1",', field: "where" },
  { text: '  "time": "2026-12-05T10:12:44Z",', field: "time" },
  {
    text: '  "resources": ["arn:aws:ecs:eu-west-1:123456789012:task/acme/4f1c…"],',
    field: "resources",
  },
  { text: '  "detail": {', field: "detail" },
  { text: '    "group": "service:acme-api",', field: "detail" },
  { text: '    "lastStatus": "STOPPED",', field: "detail" },
  {
    text: '    "stoppedReason": "Essential container in task exited"',
    field: "detail",
  },
  { text: "  }", field: "detail" },
  { text: "}" },
];

const EXPLAIN = {
  envelope: {
    title: "version and id",
    text: "Bookkeeping added by EventBridge. The id is unique per event, which is handy for spotting a duplicate delivery.",
  },
  source: {
    title: "source",
    text: "Who sent the event. AWS services use names starting with `aws.`. Your own events should use a name of your own, such as `acme.orders`. Nearly every rule filters on this first.",
  },
  detailType: {
    title: "detail-type",
    text: "The kind of event, in words. Together with source it identifies what happened: here, a task changed state.",
  },
  where: {
    title: "account and region",
    text: "Where it happened. Useful when events from several accounts or regions arrive on one bus.",
  },
  time: {
    title: "time",
    text: "When it happened, in UTC.",
  },
  resources: {
    title: "resources",
    text: "The ARNs of the things involved, here the task itself.",
  },
  detail: {
    title: "detail",
    text: "The payload. Everything above is the envelope, which looks the same for every event. The detail is different for each kind, and rules can match on any field inside it, such as `lastStatus`.",
  },
} as const;

export function EventAnatomy() {
  return <CodeAnatomy lines={LINES} explain={EXPLAIN} initial="detail" />;
}
