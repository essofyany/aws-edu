import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "Which ECS object keeps three copies of your container running and replaces any that crash?",
    options: ["A task definition", "A service", "A cluster"],
    answer: 1,
    why: "A task definition is only the recipe and a cluster only a grouping. The service is the supervisor.",
  },
  {
    q: "Your code reads files from S3. Which role needs s3:GetObject?",
    options: [
      "The task execution role",
      "The task role",
      "The role of whoever deployed it",
    ],
    answer: 1,
    why: "The task role is what your application uses at run time. The execution role is for ECS itself.",
  },
  {
    q: "A Fargate task in a private subnet stops with CannotPullContainerError and a timeout. What is missing?",
    options: [
      "A bigger task size",
      "A path to ECR: NAT gateway or VPC endpoints",
      "A public load balancer",
    ],
    answer: 1,
    why: "Pulling an image is a network call from the task. A private subnet needs a NAT gateway or VPC endpoints for ECR and S3.",
  },
  {
    q: "On Fargate, who patches the machine your containers run on?",
    options: ["You, through SSH", "AWS", "Nobody, it is never patched"],
    answer: 1,
    why: "There is no host for you to reach. That is the point of Fargate, and also why you cannot install agents on it.",
  },
  {
    q: "Why deploy with a version tag or digest and not with latest?",
    options: [
      "latest is slower to pull",
      "A moving tag hides what is really running",
      "ECS rejects latest",
    ],
    answer: 1,
    why: "If latest moves, two tasks of the same revision can run different code, and a rollback has nothing fixed to return to.",
  },
  {
    q: "A service runs 4 tasks with minimum healthy 100% and maximum 200%. How many run at the peak of a deployment?",
    options: ["4", "6", "8"],
    answer: 2,
    why: "It may start all four new tasks before stopping any old one, so eight run together for a short while.",
  },
  {
    q: "In awsvpc network mode, what does every task get?",
    options: [
      "A public IP",
      "Its own network interface and private IP",
      "A share of the host's ports",
    ],
    answer: 1,
    why: "Each task is its own network citizen with its own security group, which is why the load balancer targets task IPs directly.",
  },
];

export function ContainersQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
