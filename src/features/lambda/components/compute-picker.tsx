import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "React to an upload, a message or a schedule",
    use: "a Lambda function",
    why: "Short work that starts with an event and is idle in between is exactly what a function is for. No service to size, scale or keep alive.",
  },
  {
    label: "A NestJS API that is busy all day",
    use: "an ECS service on Fargate",
    why: "Steady traffic means the tasks are always working, so per-request pricing has nothing to save. You also keep long-lived connections to the database and a fixed, predictable bill.",
  },
  {
    label: "A NestJS API that is quiet most of the day",
    use: "a Lambda Web Function",
    why: "New in October 2026: Lambda runs an ordinary Node.js server that listens on a port, many requests per environment, billed for the CPU it uses. No handler rewrite and nothing to pay while nobody calls. Node.js only for now, in a handful of Regions.",
  },
  {
    label: "A job that runs for two hours",
    use: "a one-off ECS task",
    why: "A function stops at 30 minutes. A task started by a schedule or a message has no time limit and stops when its process exits.",
  },
  {
    label: "A workflow with steps that wait for hours",
    use: "a Lambda durable function",
    why: "It saves its progress at each step and can pause for a long time without being billed, then resume where it stopped. Use it when the waiting, not the computing, is what takes long.",
  },
  {
    label: "Glue between two AWS services",
    use: "a Lambda function",
    why: "Copy a record, call an API when an alarm fires, tidy something up at night. A few lines of code that would be silly to wrap in a container and a service.",
  },
];

export function ComputePicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
