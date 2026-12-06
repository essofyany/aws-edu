import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Message",
    tag: "A note for later",
    what: "A small piece of data, up to 1 MiB, that says something should be done or something has happened. Usually JSON.",
    like: "A slip of paper: resize image 88, or: order 1042 was placed.",
  },
  {
    name: "Producer",
    tag: "Who writes the note",
    what: "The part of your system that sends the message and moves on without waiting for the work to be done.",
    like: "A waiter who pins the order on the rail and returns to the tables.",
  },
  {
    name: "Consumer",
    tag: "Who acts on it",
    what: "A worker that takes messages and does the work, at its own pace. On ECS, a service with no load balancer.",
    like: "The cook who takes the next slip when ready.",
  },
  {
    name: "Queue",
    tag: "The order rail (SQS)",
    what: "Holds messages until a consumer takes them. Each message goes to one consumer. Workers ask for messages; nothing is pushed to them.",
    like: "The rail of order slips above the kitchen pass.",
  },
  {
    name: "Topic",
    tag: "The announcement (SNS)",
    what: "Sends a copy of every message to all of its subscribers at once. It holds nothing: it delivers, retries for a while, and forgets.",
    like: "The tannoy: everyone who is listening hears it.",
  },
  {
    name: "Subscription",
    tag: "One listener",
    what: "A link from a topic to one destination, such as a queue, a function, an email address or a web address. It can carry a filter.",
    like: "A department that asked to hear announcements about refunds only.",
  },
  {
    name: "Event bus",
    tag: "The sorting office (EventBridge)",
    what: "Receives events from AWS services and your own apps, and routes each one by its content to whoever asked for that kind.",
    like: "A mail room that reads each envelope and puts it in the right pigeonholes.",
  },
  {
    name: "Rule",
    tag: "A sorting instruction",
    what: "A pattern that describes the events you want, and the targets that should receive them.",
    like: "Anything from Finance marked urgent goes to the director.",
  },
  {
    name: "Visibility timeout",
    tag: "The handling time",
    what: "How long a message stays hidden after a worker takes it. If the worker does not delete it in time, the message comes back for someone else.",
    like: "A slip held by a cook. If the cook walks out, it goes back on the rail.",
  },
  {
    name: "Dead-letter queue",
    tag: "The problem pile",
    what: "A second queue for messages that failed too many times, so they stop being retried and a person can inspect them.",
    like: "The tray for orders nobody could make.",
  },
];

export function MsgBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={3} />;
}
