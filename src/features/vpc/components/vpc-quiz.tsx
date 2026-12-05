import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "What makes a subnet public?",
    options: [
      "Calling it public",
      "A default route to an internet gateway",
      "Having a NAT gateway inside it",
    ],
    answer: 1,
    why: "Public is not a setting. A subnet is public when its route table sends 0.0.0.0/0 to an internet gateway.",
  },
  {
    q: "How many Availability Zones can one subnet span?",
    options: ["Exactly one", "Two, for redundancy", "All zones in the region"],
    answer: 0,
    why: "A subnet lives in one zone. To survive a zone failure you create a subnet in each zone.",
  },
  {
    q: "A /24 subnet holds 256 addresses. How many can your servers use in AWS?",
    options: ["256", "254", "251"],
    answer: 2,
    why: "AWS keeps five in every subnet: the first four and the last one.",
  },
  {
    q: "A server in a private subnet must download updates. What does it need?",
    options: [
      "A public IP address",
      "A default route to a NAT gateway",
      "A Network ACL",
    ],
    answer: 1,
    why: "The NAT gateway lets it start connections outward while staying unreachable from outside.",
  },
  {
    q: "The route table has 10.0.0.0/16 → local and 0.0.0.0/0 → igw. Where does a packet for 10.0.5.9 go?",
    options: ["To the internet gateway", "It stays local", "It is dropped"],
    answer: 1,
    why: "Both routes contain the address, and the most specific one (/16) wins.",
  },
  {
    q: "A security group allows inbound HTTPS. Do you need an outbound rule for the reply?",
    options: [
      "Yes, always",
      "No, replies are allowed automatically",
      "Only for IPv6",
    ],
    answer: 1,
    why: "Security groups are stateful: they remember the connection and let the reply through.",
  },
  {
    q: "Which firewall can contain an explicit deny rule?",
    options: ["A security group", "A network ACL", "Both"],
    answer: 1,
    why: "Security groups only hold allow rules. Network ACLs have numbered allow and deny rules.",
  },
];

export function VpcQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
