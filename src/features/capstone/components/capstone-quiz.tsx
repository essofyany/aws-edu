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
    q: "The e-filing service finds an earlier attempt for a submission ID with no recorded answer. What does it do?",
    options: [
      "Sends the filing again",
      "Asks the court, or sets it aside for a person",
      "Deletes the message",
    ],
    answer: 1,
    why: "The court may already have it. Sending on a guess is how duplicates happen, and deleting is how filings are lost.",
  },
  {
    q: "Which services can connect to the database?",
    options: [
      "All of them",
      "The API, and the e-filing service for its own ledger",
      "The portal and the dashboard",
    ],
    answer: 1,
    why: "The API holds the cases. The e-filing service has a database user that can touch one collection, its ledger, and no case data.",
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
