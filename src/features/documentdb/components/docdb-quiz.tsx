import { Quiz, type QuizQuestion } from "@/components/quiz";

const QUESTIONS: readonly QuizQuestion[] = [
  {
    q: "You add a replica to a DocumentDB cluster. What gets copied?",
    options: [
      "The whole data set, to the new instance",
      "Nothing: it reads the shared volume",
      "Only the indexes",
    ],
    answer: 1,
    why: "Instances hold no data. All of them work on one cluster volume, which is why adding a replica takes minutes whatever the data size.",
  },
  {
    q: "How is the data in a cluster volume stored?",
    options: [
      "One copy per instance",
      "Six copies across three zones",
      "Three copies in one zone",
    ],
    answer: 1,
    why: "Always six copies in three Availability Zones, even for a cluster with a single instance.",
  },
  {
    q: "Your app starts against a 5.0 cluster and the first insert fails with Retryable writes are not supported. What is the fix?",
    options: [
      "Upgrade the driver",
      "Add retryWrites=false to the connection string",
      "Give the user more permissions",
    ],
    answer: 1,
    why: "Drivers ask for retryable writes by default, and engines before 8.0.2 reject them.",
  },
  {
    q: "Can you open a DocumentDB cluster from your laptop over the internet?",
    options: [
      "Yes, with the password",
      "No, only from inside its VPC",
      "Yes, if TLS is on",
    ],
    answer: 1,
    why: "A cluster has no public address. Use a VPN or an SSH tunnel through a machine in the VPC.",
  },
  {
    q: "A cluster with one instance and no replica loses that instance. What happens?",
    options: [
      "Data is lost",
      "A new instance is built, and the database is down for minutes",
      "Nothing, it has six copies",
    ],
    answer: 1,
    why: "The data is safe on the volume, but something has to serve it. With a replica, failover takes a moment instead.",
  },
  {
    q: "You restore yesterday's backup. Where does it go?",
    options: [
      "Over the current cluster",
      "Into a new cluster with its own endpoint",
      "Into a new database on the same cluster",
    ],
    answer: 1,
    why: "Restores always create a new cluster. The running one is never touched.",
  },
  {
    q: "400 GB of data, and the app may be down for a few minutes at most. Which migration approach?",
    options: [
      "Offline, with mongodump",
      "Online, with AWS DMS",
      "Copy the data files",
    ],
    answer: 1,
    why: "DMS copies the data and then follows changes, so the only downtime is the switch. Above about 1 TB, the hybrid approach is faster.",
  },
];

export function DocdbQuiz() {
  return <Quiz questions={QUESTIONS} />;
}
