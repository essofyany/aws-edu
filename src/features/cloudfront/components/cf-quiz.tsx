import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "A file is cached at the edge in Paris. A visitor in Tokyo asks for it for the first time. What happens?",
    options: [
      "Tokyo's edge gets it from Paris",
      "Tokyo's edge fetches it from the origin",
      "The visitor is sent to Paris",
    ],
    answer: 1,
    why: "Each edge location has its own cache and fills it from the origin on the first request.",
  },
  {
    q: "A request matches both /api/* (listed first) and *.jpg (listed third). Which behavior handles it?",
    options: ["/api/*", "*.jpg", "The default"],
    answer: 0,
    why: "Behaviors are tried in order and the first match wins.",
  },
  {
    q: "You add the session cookie to the cache key of a static page. What happens to the hit ratio?",
    options: ["It goes up", "Nothing", "It drops to almost zero"],
    answer: 2,
    why: "Every visitor's cookie is different, so every request has its own key and nothing is shared.",
  },
  {
    q: "The origin sends max-age=3600 and the cache policy's maximum TTL is 600. How long does the edge keep the object?",
    options: ["3,600 seconds", "600 seconds", "One day"],
    answer: 1,
    why: "The origin's value is used only within the policy's minimum and maximum.",
  },
  {
    q: "How do you release new JavaScript without invalidating the cache?",
    options: [
      "Give each build's files a new name",
      "Lower the TTL to zero",
      "Restart the distribution",
    ],
    answer: 0,
    why: "A hashed file name is a new cache key. Only the page that points to it needs a short TTL.",
  },
  {
    q: "What makes a private S3 bucket readable by CloudFront and by nobody else?",
    options: [
      "A public bucket policy",
      "Origin access control and a bucket policy naming the distribution",
      "An access key in the origin settings",
    ],
    answer: 1,
    why: "CloudFront signs its requests, and the bucket policy allows the CloudFront service for that one distribution.",
  },
  {
    q: "In which Region must the certificate for a CloudFront distribution be?",
    options: ["The origin's Region", "us-east-1", "Any Region"],
    answer: 1,
    why: "CloudFront is global and reads certificates from N. Virginia only.",
  },
];

export function CfQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
