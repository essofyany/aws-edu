import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "You stop an instance for the weekend. What do you still pay for?",
    options: ["Nothing", "Its EBS volumes", "The full hourly price"],
    answer: 1,
    why: "Compute billing pauses when the instance is stopped. The disks still exist, so their storage is still billed.",
  },
  {
    q: "After a stop and start, which of these has changed?",
    options: [
      "The private IP",
      "The data on the root EBS volume",
      "The auto-assigned public IP",
    ],
    answer: 2,
    why: "The public address goes back to the pool on stop. Use an Elastic IP or a load balancer if you need a stable address.",
  },
  {
    q: "In c7g.xlarge, what does the c tell you?",
    options: [
      "It is the cheapest type",
      "It is compute optimized",
      "It has a C drive",
    ],
    answer: 1,
    why: "The first letter is the family: c for compute, m for general purpose, r for memory, t for burstable.",
  },
  {
    q: "Where should you never keep the only copy of important data?",
    options: ["On an EBS volume", "On instance store", "In a snapshot"],
    answer: 1,
    why: "Instance store is wiped when the instance stops, is terminated, or its host fails.",
  },
  {
    q: "An EBS volume is in eu-west-1a. Can it attach to an instance in eu-west-1b?",
    options: [
      "Yes, directly",
      "No, but a snapshot can be restored in 1b",
      "Only if both are stopped",
    ],
    answer: 1,
    why: "Volumes are tied to one zone. Snapshots are regional, so they are the way across.",
  },
  {
    q: "A nightly job can be restarted if interrupted. Which pricing fits best?",
    options: ["On-Demand", "Spot", "A three-year commitment"],
    answer: 1,
    why: "Spot capacity is the cheapest and can be reclaimed at short notice, which is fine for work that can resume.",
  },
  {
    q: "What does an Auto Scaling group do when one of its instances fails?",
    options: [
      "Sends you an email and waits",
      "Launches a replacement",
      "Stops the whole group",
    ],
    answer: 1,
    why: "It keeps the desired number of healthy instances running, which is self-healing as well as scaling.",
  },
];

export function Ec2Quiz() {
  return <Quiz questions={QUESTIONS} />;
}
