import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "A password is in the environment block of a task definition. Who can read it?",
    options: [
      "Only the running container",
      "Anyone who can view the task definition",
      "Nobody, ECS encrypts it",
    ],
    answer: 1,
    why: "The environment block is stored and displayed as plain text. Use the secrets block for anything sensitive.",
  },
  {
    q: "Which role does ECS use to fetch the secrets listed in a task definition?",
    options: ["The task execution role", "The task role", "Your own user"],
    answer: 0,
    why: "Injection happens before your code runs, so it is the execution role's job.",
  },
  {
    q: "A secret is rotated. What happens to tasks that received it as an environment variable?",
    options: [
      "They are updated within a minute",
      "They keep the old value until they are replaced",
      "They stop immediately",
    ],
    answer: 1,
    why: "ECS reads the secret once, when the container starts. A new deployment is needed to pick up the new value.",
  },
  {
    q: "A secret uses a customer managed KMS key. Besides GetSecretValue, what must the role be allowed to do?",
    options: ["kms:Decrypt on that key", "iam:PassRole", "Nothing more"],
    answer: 0,
    why: "Reading the secret means decrypting it, and with your own key that is a separate permission.",
  },
  {
    q: "Where should a feature flag and a service URL go?",
    options: [
      "Secrets Manager",
      "Parameter Store, as plain Strings",
      "Hard-coded in the image",
    ],
    answer: 1,
    why: "They are configuration, not secrets. Standard parameters are free and can change without a new build.",
  },
  {
    q: "You find a live API key in last year's Git history. What comes first?",
    options: [
      "Delete the file in a new commit",
      "Replace the key with a new one",
      "Make the repository private",
    ],
    answer: 1,
    why: "The old key is in every clone and cannot be recalled. Only replacing it makes the leaked copy worthless.",
  },
  {
    q: "What does CloudTrail record when a task reads a secret?",
    options: [
      "The secret's value",
      "Who read which secret, and when",
      "Nothing",
    ],
    answer: 1,
    why: "The call is logged, the value never is. That is what makes the audit trail safe to share.",
  },
];

export function SecretsQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
