import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "Nobody has run the compatibility tool",
    fix: "Run it on the code or the logs",
    why: "It lists the operators and commands your app uses that DocumentDB does not support. Better to learn that in week one than at switch-over.",
  },
  {
    issue: "The source MongoDB is a single standalone server",
    fix: "Convert it to a replica set",
    why: "DMS follows changes by reading the oplog, and only a replica set has one. Without it, only the offline approach is possible.",
  },
  {
    issue: "The plan is to build indexes after loading the data",
    fix: "Create them first, with the index tool",
    why: "DMS does not copy indexes. Building them afterwards on full collections is slow, and DocumentDB builds only one index per collection at a time.",
  },
  {
    issue:
      "The app uses the driver's default retryWrites setting, and the target is engine 5.0",
    fix: "Add retryWrites=false, or target 8.0",
    why: "On engines before 8.0.2 the first write fails with Retryable writes are not supported.",
  },
  {
    issue: "Two reports rely on documents coming back in insertion order",
    fix: "Add an explicit sort",
    why: "DocumentDB guarantees no order without one. The reports would work in testing and shuffle in production.",
  },
  {
    issue: "Developers open the database from their laptops",
    fix: "Set up a VPN or a tunnel",
    why: "A cluster is reachable only from inside its VPC. Decide before migration day how people will run their tools.",
  },
];

export function ReadinessCheckup() {
  return <Checkup findings={FINDINGS} />;
}
