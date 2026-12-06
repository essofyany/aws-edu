import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Function",
    tag: "Code with no server",
    what: "Your code plus its settings: memory, timeout, role. AWS runs it when something asks, and runs nothing when nothing asks.",
    like: "A plumber you call when there is a leak, not one you keep on salary.",
  },
  {
    name: "Handler",
    tag: "The front door",
    what: "The one function in your code that Lambda calls. It receives the event and returns the result.",
    like: "The counter where every customer is served.",
  },
  {
    name: "Event",
    tag: "The reason it ran",
    what: "A JSON document describing what happened: an upload, a batch of queue messages, an HTTP request, a tick of a schedule.",
    like: "The job sheet handed to the plumber.",
  },
  {
    name: "Trigger",
    tag: "Who rings the bell",
    what: "The connection between a source and the function. S3, SQS, EventBridge, a schedule and a URL can all be triggers.",
    like: "The doorbell wiring: which button rings which bell.",
  },
  {
    name: "Execution environment",
    tag: "A tiny private machine",
    what: "A small isolated virtual machine that holds your code and serves one request at a time. Lambda creates, reuses and removes these for you.",
    like: "A workbench set up for one job at a time.",
  },
  {
    name: "Cold start",
    tag: "Setting up the bench",
    what: "The delay when a request needs a new environment: download the code, start the runtime, run your start-up code. Later requests on that environment skip it.",
    like: "The first customer of the day waits while the lights go on.",
  },
  {
    name: "Execution role",
    tag: "What the code may do",
    what: "The IAM role the function runs as. Its permissions are what your code can touch: this bucket, that queue, the log group.",
    like: "The plumber's key card for the building.",
  },
  {
    name: "Resource policy",
    tag: "Who may call it",
    what: "A policy on the function itself saying which services or accounts may invoke it. S3 and EventBridge need an entry here.",
    like: "The list of people allowed to call the plumber out.",
  },
  {
    name: "Concurrency",
    tag: "How many at once",
    what: "The number of environments busy at the same moment. An account has a limit, 1,000 by default, shared by all its functions in a Region.",
    like: "How many plumbers are out on jobs right now.",
  },
  {
    name: "Timeout and memory",
    tag: "The two dials",
    what: "Memory sets how much RAM, and CPU with it. Timeout is when Lambda gives up on a run. Together they set the price of each call.",
    like: "How big a van to send, and how long before it is called back.",
  },
];

export function LambdaBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={4} />;
}
