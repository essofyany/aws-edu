import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "Block Public Access is switched off",
    fix: "Turn it back on",
    why: "It is the safety net that stops any policy from exposing data by mistake. Leave it on for every bucket that is not a deliberate public website.",
  },
  {
    issue: 'The bucket policy allows s3:* to "*"',
    fix: "Grant only what is needed",
    why: "That statement lets anyone read, overwrite and delete everything. Name the principals and the few actions they need.",
  },
  {
    issue: "Versioning is off on the customer documents bucket",
    fix: "Turn on versioning",
    why: "Without it, one bad script or one wrong click overwrites or deletes data for good.",
  },
  {
    issue: "Three years of logs sit in S3 Standard",
    fix: "Add lifecycle rules",
    why: "Nobody reads old logs. Moving them to a colder class and deleting them after a set time cuts the bill without any manual work.",
  },
  {
    issue: "The bucket accepts plain HTTP requests",
    fix: "Require HTTPS in the bucket policy",
    why: "A Deny statement on the condition aws:SecureTransport = false makes sure data is never sent unencrypted.",
  },
  {
    issue: "The upload service uses an access key from 2023",
    fix: "Switch to a role and presigned links",
    why: "A role gives the service temporary credentials, and presigned links let browsers upload without holding any key at all.",
  },
];

export function S3Checkup() {
  return <Checkup findings={FINDINGS} />;
}
