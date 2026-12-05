import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "You want acme.example, the bare domain, to reach your load balancer. Which record?",
    options: [
      "A CNAME to the load balancer's name",
      "An alias record",
      "An A record with its IP address",
    ],
    answer: 1,
    why: "A CNAME is not allowed at the top of a zone, and a load balancer's addresses change. The alias handles both.",
  },
  {
    q: "You changed a record whose TTL was one hour. Twenty minutes later some users still reach the old server. Why?",
    options: [
      "Route 53 is slow to update",
      "Resolvers still hold the old answer",
      "The users must restart their browsers",
    ],
    answer: 1,
    why: "Route 53 serves the new value at once. Resolvers keep what they fetched earlier until its TTL runs out.",
  },
  {
    q: "Which routing policy sends users to a standby region only when the main one fails its health check?",
    options: ["Weighted", "Latency", "Failover"],
    answer: 2,
    why: "Failover has a primary and a secondary record, and a health check that decides between them.",
  },
  {
    q: "A certificate lists only *.acme.example. Which address shows a padlock?",
    options: ["acme.example", "api.acme.example", "v2.api.acme.example"],
    answer: 1,
    why: "A wildcard covers exactly one level. Add the bare domain as a second name to cover it too.",
  },
  {
    q: "Your load balancer answers 503. What is the most likely cause?",
    options: [
      "The target group has no targets",
      "The DNS record is wrong",
      "The certificate expired",
    ],
    answer: 0,
    why: "503 comes from the load balancer when it has nowhere to send the request. With ECS, check whether tasks are starting.",
  },
  {
    q: "You need to send /api/* to one service and everything else to another. Which load balancer?",
    options: [
      "Network Load Balancer",
      "Application Load Balancer",
      "Either one",
    ],
    answer: 1,
    why: "Only the Application Load Balancer reads the HTTP request, so only it can route on host and path.",
  },
  {
    q: "Rule 10 says path /api/* goes to A. Rule 20 says host api.acme.example goes to B. Where does api.acme.example/api/users go?",
    options: ["A", "B", "Both, in turn"],
    answer: 0,
    why: "Both match, and the rule with the lowest priority number wins. Order your rules from most to least specific.",
  },
];

export function TrafficQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
