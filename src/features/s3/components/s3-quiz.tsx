import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "What is the folder 2026/q1/ in an S3 bucket?",
    options: [
      "A directory, as on a laptop",
      "Part of the object's key",
      "A separate bucket",
    ],
    answer: 1,
    why: "S3 is flat. Tools group keys that share a prefix and draw them as folders.",
  },
  {
    q: "A new bucket has default settings. Can a stranger with the object's URL download it?",
    options: ["Yes, URLs are public", "No, they get 403", "Only over HTTPS"],
    answer: 1,
    why: "Buckets are private by default and Block Public Access is on. A URL alone grants nothing.",
  },
  {
    q: "Block Public Access is on, and the bucket policy allows everyone to read. What happens to a stranger's request?",
    options: [
      "Allowed, the policy wins",
      "Denied, the block wins",
      "Allowed for one hour",
    ],
    answer: 1,
    why: "Block Public Access overrides any policy that would make the bucket public.",
  },
  {
    q: "Versioning is on and you delete a file. What does S3 do?",
    options: [
      "Erases every version",
      "Adds a delete marker on top",
      "Moves it to a trash bucket",
    ],
    answer: 1,
    why: "The older versions stay underneath. Remove the marker and the file is back.",
  },
  {
    q: "Backups you read about once a month but need at once when you do. Which class?",
    options: ["S3 Standard", "S3 Standard-IA", "S3 Glacier Deep Archive"],
    answer: 1,
    why: "Infrequent Access costs less to store, still answers in milliseconds, and charges a fee per read.",
  },
  {
    q: "Why can One Zone-IA be cheaper than Standard-IA?",
    options: [
      "It is slower",
      "It keeps data in a single zone",
      "It has no encryption",
    ],
    answer: 1,
    why: "The other classes spread data over at least three zones. One Zone gives that up, so use it only for data you can rebuild.",
  },
  {
    q: "How should a browser download a private file without AWS credentials?",
    options: [
      "Make the bucket public",
      "Put an access key in the page",
      "Use a presigned link from your app",
    ],
    answer: 2,
    why: "The link carries a signature and an expiry time, so the bucket stays private and no secret reaches the browser.",
  },
];

export function S3Quiz() {
  return <Quiz questions={QUESTIONS} />;
}
