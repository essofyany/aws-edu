import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "When does the citizen get their reference number?",
    options: [
      "After the court accepts the filing",
      "As soon as the submission is safely stored",
      "After the confirmation email is sent",
    ],
    answer: 1,
    why: "The API answers once the submission and its job are saved. Everything slower happens afterwards, from queues.",
  },
  {
    q: "The court's system is down for a day. What happens to filings submitted meanwhile?",
    options: [
      "They are rejected",
      "They wait in the e-filing queue",
      "They are stored in the portal",
    ],
    answer: 1,
    why: "The queue holds them, the service keeps retrying, and an alarm tells the team they are waiting.",
  },
  {
    q: "Why is the submission ID sent with every filing attempt?",
    options: [
      "For logging",
      "So a retry cannot create a second case",
      "The court requires it for billing",
    ],
    answer: 1,
    why: "Queues deliver at least once. The ID lets a repeat be recognised and ignored.",
  },
  {
    q: "Which services can connect to the database?",
    options: ["All of them", "The API and the dashboard", "Only the API"],
    answer: 2,
    why: "The database's security group names the API alone. Workers report back through a queue.",
  },
  {
    q: "An attacker finds a flaw in the public portal. What can they reach through its IAM role?",
    options: ["The case database", "The stored documents", "Nothing"],
    answer: 2,
    why: "The portal's role has no permissions. It can only call the API, like any visitor.",
  },
  {
    q: "Why does doc-gen run as a single instance?",
    options: [
      "To save money",
      "PocketBase keeps its data in a local file and cannot run as two copies",
      "It is rarely used",
    ],
    answer: 1,
    why: "It is a deliberate single point. The queue in front turns its downtime into a delay.",
  },
  {
    q: "Which alarm matters most in this system?",
    options: [
      "High CPU on the portal",
      "A message in the e-filing dead-letter queue",
      "A slow page load",
    ],
    answer: 1,
    why: "It means a filing failed repeatedly and is waiting for a person. Everything else is recoverable without anyone noticing.",
  },
];

export function CapstoneQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
