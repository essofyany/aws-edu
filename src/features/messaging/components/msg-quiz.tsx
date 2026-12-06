import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "A worker receives a message and crashes before deleting it. What happens to the message?",
    options: [
      "It is lost",
      "It reappears after the visibility timeout",
      "It goes straight to the dead-letter queue",
    ],
    answer: 1,
    why: "Receiving only hides a message. Deleting removes it. An undeleted message comes back for another worker.",
  },
  {
    q: "Billing, email and analytics must all react to a new order. What do you build?",
    options: [
      "One queue that all three read",
      "A topic with a queue per service",
      "Three direct calls from the API",
    ],
    answer: 1,
    why: "A queue gives each message to one consumer. A topic copies it to every subscriber, and a queue per service lets each work at its own pace.",
  },
  {
    q: "What does a standard SQS queue promise?",
    options: [
      "Exactly once, in order",
      "At least once, in no particular order",
      "At most once",
    ],
    answer: 1,
    why: "Duplicates and reordering are possible, which is the price of unlimited throughput. Handlers must be safe to repeat.",
  },
  {
    q: "In a FIFO queue, message A1 is being processed. Which message can a second worker take?",
    options: [
      "A2, the next for that customer",
      "B1, from another group",
      "None until A1 is done",
    ],
    answer: 1,
    why: "A group with a message in progress is locked, to keep its order. Other groups carry on.",
  },
  {
    q: "A job takes 90 seconds and the visibility timeout is 30. What will you see?",
    options: [
      "Jobs running more than once",
      "Jobs being skipped",
      "Nothing unusual",
    ],
    answer: 0,
    why: "After 30 seconds the queue assumes the worker died and gives the message to another one.",
  },
  {
    q: "You want to run a clean-up task every night at 02:00. Which service?",
    options: ["SQS with a delay", "EventBridge Scheduler", "SNS"],
    answer: 1,
    why: "Scheduler starts a target at fixed times. An SQS delay tops out at 15 minutes.",
  },
  {
    q: "Where do you catch the event that an ECS task has stopped?",
    options: [
      "A rule on EventBridge's default bus",
      "An SNS topic you create",
      "The task's log group",
    ],
    answer: 0,
    why: "AWS services publish their events to the default bus. A rule matching source aws.ecs and the status sends them where you want.",
  },
];

export function MsgQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
