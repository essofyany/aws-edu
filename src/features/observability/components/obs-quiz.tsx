import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "You launch an EC2 instance and open CloudWatch. Which of these is missing?",
    options: ["CPU utilisation", "Memory use", "Network traffic"],
    answer: 1,
    why: "AWS measures from outside the operating system. Memory and disk space need the CloudWatch agent.",
  },
  {
    q: "Average latency is 229 ms and p99 is 2,400 ms. What is going on?",
    options: [
      "Every request is slow",
      "Most are fast, a few are very slow",
      "The metric is broken",
    ],
    answer: 1,
    why: "A few terrible requests barely move an average. A percentile shows them, which is why latency alarms use one.",
  },
  {
    q: "Your Fargate task writes logs to /var/log/app.log. Where can you read them tomorrow?",
    options: [
      "In CloudWatch Logs",
      "By connecting to the host over SSH",
      "Nowhere",
    ],
    answer: 2,
    why: "Only stdout and stderr are collected, there is no host to reach, and the file is gone when the task stops.",
  },
  {
    q: "An alarm needs 3 out of 3 minutes above the threshold. Errors spike for one minute. What happens?",
    options: ["It fires at once", "Nothing", "It goes to INSUFFICIENT_DATA"],
    answer: 1,
    why: "One breaching minute out of three is not enough. That is the trade: fewer false alarms, slower reaction.",
  },
  {
    q: "Someone removed a bucket policy last week. Where do you find out who?",
    options: ["CloudWatch Logs", "CloudTrail", "S3 request metrics"],
    answer: 1,
    why: "Changing a bucket's settings is an API call, and CloudTrail records each one with the identity behind it.",
  },
  {
    q: "A task crashed yesterday evening. This morning you look for it in the ECS console. What do you find?",
    options: [
      "The task, with its stopped reason",
      "Nothing, unless task events were being captured",
      "A link to its memory dump",
    ],
    answer: 1,
    why: "Stopped tasks stay visible for about an hour. Event capture stores task events in CloudWatch Logs for as long as you choose.",
  },
  {
    q: "How long does a new log group keep its logs?",
    options: ["7 days", "90 days", "Forever, until you set a retention"],
    answer: 2,
    why: "Never expire is the default, and you are billed for all of it. Set retention when you create the group.",
  },
];

export function ObsQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
