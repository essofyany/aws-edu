import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "What do you pay for when a function is not being called?",
    options: ["A small hourly fee", "Nothing", "The memory it reserved"],
    answer: 1,
    why: "On-demand functions are billed per request and per millisecond of running time. Idle costs nothing.",
  },
  {
    q: "Three requests arrive at the same instant and one environment is warm. What happens?",
    options: [
      "They queue for the one environment",
      "Two more environments start cold",
      "Two are refused",
    ],
    answer: 1,
    why: "An environment serves one request at a time. Lambda starts more for simultaneous requests.",
  },
  {
    q: "Where should a database client be created?",
    options: [
      "Inside the handler",
      "Outside the handler",
      "In a separate function",
    ],
    answer: 1,
    why: "Code outside the handler runs once per environment, and the client is reused by every later call.",
  },
  {
    q: "S3 invokes a function that throws an error every time. By default, what happens to the event?",
    options: [
      "It is retried forever",
      "It is retried twice and discarded",
      "It goes back to S3",
    ],
    answer: 1,
    why: "Asynchronous events get the first try and two retries. Add an on-failure destination to keep the ones that fail.",
  },
  {
    q: "How long can one run of an on-demand function last?",
    options: ["5 minutes", "15 minutes", "30 minutes"],
    answer: 2,
    why: "The limit was 15 minutes for eight years and doubled in November 2026.",
  },
  {
    q: "You give a function more memory. What else changes?",
    options: [
      "Nothing",
      "It gets more CPU, and the price per millisecond rises",
      "Its timeout gets longer",
    ],
    answer: 1,
    why: "CPU is allocated in proportion to memory. More memory can make a run shorter, and sometimes cheaper overall.",
  },
  {
    q: "A busy API serves 100 million requests a month. Which is likely cheaper?",
    options: [
      "A function, always",
      "Containers that are always on",
      "They cost the same",
    ],
    answer: 1,
    why: "Per-request pricing wins when code is mostly idle. A service that is always busy is cheaper on capacity you pay for by the hour.",
  },
];

export function LambdaQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
