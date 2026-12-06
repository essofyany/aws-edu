import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "API", note: "the producer" },
  { name: "SNS topic", note: "orders" },
  { name: "SQS queues", note: "one per service" },
  { name: "Workers", note: "ECS tasks" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The API accepts an order",
    text: "It saves the order, publishes one message to the topic and answers the customer. It does not charge the card, send the email or update the reports itself.",
    wire: 'publish → topic orders   {"eventType": "order_placed", "orderId": 1042, "amount": 250}',
  },
  {
    actor: 1,
    title: "The topic copies it to every subscriber",
    text: "Each subscribed queue whose filter matches gets its own copy within milliseconds. The topic keeps nothing afterwards.",
    wire: "→ billing-queue · email-queue · analytics-queue",
  },
  {
    actor: 2,
    title: "The queues hold the copies",
    text: "Now the message is safe three times over, once per service. If the email service is being deployed right now, its copy simply waits.",
    wire: "billing-queue: 1 waiting · email-queue: 1 waiting · analytics-queue: 1 waiting",
  },
  {
    actor: 3,
    title: "Each worker takes its copy",
    text: "The billing worker charges the card and deletes its message. The analytics worker records the sale and deletes its message. Neither knows the other exists.",
    wire: "billing: receive → charge → delete ✓",
  },
  {
    actor: 3,
    title: "One worker fails",
    text: "The email provider is down, so the email worker throws an error and does not delete its message. After the visibility timeout it gets the message again, and again.",
    wire: "email: receive ×1 … ×2 … ×3 (provider unreachable)",
  },
  {
    actor: 2,
    title: "The failure stays contained",
    text: "After three attempts the message moves to the email queue's dead-letter queue. Billing and analytics finished long ago, the customer was charged once, and one email is waiting to be redriven when the provider is back.",
    wire: "email-dlq: 1 message · alarm fires",
  },
];

export function OrderWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
