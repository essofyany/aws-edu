import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The queue has no dead-letter queue",
    fix: "Add one, with a max receive count",
    why: "Without it, one message that always fails is retried forever, burning worker time and hiding in the queue. With it, the bad message is set aside after a few tries and you get something to inspect.",
  },
  {
    issue: "The visibility timeout is 30 seconds and a job takes two minutes",
    fix: "Raise the timeout above the job time",
    why: "Otherwise every job is handed to a second worker while the first is still running. Set it to a comfortable multiple of your slowest job.",
  },
  {
    issue: "Processing a message twice charges the customer twice",
    fix: "Make the handler safe to repeat",
    why: "A standard queue delivers at least once, so duplicates will happen. Record the order ID you have already charged and skip it the second time.",
  },
  {
    issue: "Workers ask for messages and return at once when there are none",
    fix: "Use long polling, 20 seconds",
    why: "With a wait time of zero, idle workers hammer the queue with empty requests that you pay for. Long polling waits for a message to arrive and answers the moment one does.",
  },
  {
    issue: "Nothing alerts when the queue backs up",
    fix: "Alarm on message age and on the dead-letter queue",
    why: "The age of the oldest message tells you workers are stuck or too few. Any message in the dead-letter queue means something failed for good.",
  },
  {
    issue: "Workers are killed mid-job on every deployment",
    fix: "Finish the current message on shutdown",
    why: "ECS sends a stop signal and waits before killing the task. A worker that stops taking new messages and finishes the one in hand makes deployments invisible.",
  },
];

export function MsgCheckup() {
  return <Checkup findings={FINDINGS} />;
}
