import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "You create a new IAM user and attach nothing. What can it do?",
    options: [
      "Read-only access to everything",
      "Nothing at all",
      "Whatever the root user can do",
    ],
    answer: 1,
    why: "Every request starts denied. With no policy there is no Allow, so everything is an implicit deny.",
  },
  {
    q: "One policy allows s3:DeleteObject. Another denies it. What happens?",
    options: [
      "Allowed, because Allow came first",
      "It depends on which policy is newer",
      "Denied",
    ],
    answer: 2,
    why: "An explicit Deny beats any Allow. Order and age do not matter.",
  },
  {
    q: "Which of these can sign in or make requests?",
    options: ["A group", "A user", "A policy"],
    answer: 1,
    why: "Users and roles are identities. A group is only a container, and a policy is only a document.",
  },
  {
    q: "Your app on EC2 needs to read from S3. What do you give it?",
    options: [
      "An IAM role attached to the instance",
      "An access key in a config file",
      "The root password",
    ],
    answer: 0,
    why: "A role provides temporary credentials that refresh on their own, so no secret is stored on the server.",
  },
  {
    q: "How many times will AWS show you a secret access key?",
    options: [
      "Any time, in the console",
      "Once, when you create it",
      "Once a day",
    ],
    answer: 1,
    why: "It is shown only at creation. If it is lost, you create a new key.",
  },
  {
    q: "What does a permissions boundary do?",
    options: [
      "Grants extra permissions",
      "Sets the most an identity can ever be granted",
      "Replaces all other policies",
    ],
    answer: 1,
    why: "A boundary is a ceiling. The identity still needs an Allow from a normal policy, and the boundary must permit it too.",
  },
  {
    q: "In a role, which policy decides who may assume it?",
    options: [
      "The trust policy",
      "The permissions policy",
      "The bucket policy",
    ],
    answer: 0,
    why: "The trust policy names who may assume the role. The permissions policy says what the role can then do.",
  },
];

export function IamQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
