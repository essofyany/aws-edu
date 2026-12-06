import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "Do this job in the background",
    use: "an SQS queue",
    why: "The API puts a message on the queue and answers the user at once. A worker picks it up, and if the worker fails the message is retried. One message, one worker.",
  },
  {
    label: "Several services must react to one thing",
    use: "an SNS topic with a queue per service",
    why: "Publish once. Each service has its own queue subscribed to the topic, so each gets its own copy and works at its own speed. Adding a fourth service changes nothing for the publisher.",
  },
  {
    label: "React when something happens in AWS",
    use: "an EventBridge rule on the default bus",
    why: "AWS services already send their events there: a task stopped, an object was uploaded, an alarm fired. A rule picks the ones you care about and sends them to a target.",
  },
  {
    label: "Run something every night at two",
    use: "EventBridge Scheduler",
    why: "A schedule that starts an ECS task, calls a function or sends a message at fixed times. It replaces the cron server that everyone forgets about.",
  },
  {
    label: "One customer's messages must stay in order",
    use: "an SQS FIFO queue",
    why: "Messages with the same group ID are delivered strictly in order, one at a time, while different customers are processed in parallel.",
  },
  {
    label: "Notify a person by email or text",
    use: "an SNS topic",
    why: "A subscription can be an email address or a phone number as well as a queue. Good for alerts to the team, such as a CloudWatch alarm.",
  },
];

export function ServicePicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
