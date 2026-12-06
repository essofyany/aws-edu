import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The API calls the court's system inside the citizen's request",
    fix: "Save, answer, and file from a queue",
    why: "The court's uptime becomes the portal's uptime, and a failed call loses the filing. With a queue between them, a court outage is a delay that nobody on the portal notices.",
  },
  {
    issue: "All six services run with the same IAM role",
    fix: "One role per service, with only what it uses",
    why: "A flaw in the public portal would hand over the database password and the court's credentials. Separate roles keep a break-in where it started.",
  },
  {
    issue: "The load balancer has a public address",
    fix: "Make it internal, behind a CloudFront VPC origin",
    why: "Anyone who finds the address skips the firewall and the rate limits. With no public address there is nothing to find.",
  },
  {
    issue: "Nothing alerts when a filing lands in the dead-letter queue",
    fix: "Alarm on it, and show it in the dashboard",
    why: "A dead-letter queue without an alarm is a place where filings go to be forgotten. It keeps messages for 14 days at most.",
  },
  {
    issue: "Interview answers are written to the application logs",
    fix: "Log the submission ID and nothing else",
    why: "Logs are read by more people, kept in more places and protected less carefully than the database. An ID is enough to follow a filing across every service.",
  },
  {
    issue: "Doc-gen's disk has never been backed up",
    fix: "Snapshot the volume daily and keep files in S3",
    why: "It is one instance with the court's templates on one disk. A snapshot turns losing the instance into an hour's delay.",
  },
];

export function CapstoneCheckup() {
  return <Checkup findings={FINDINGS} />;
}
