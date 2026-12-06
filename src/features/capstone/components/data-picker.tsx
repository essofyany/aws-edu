import { type Situation, SituationPicker } from "@/components/situation-picker";

const DATA: readonly Situation[] = [
  {
    label: "Interview answers",
    use: "DocumentDB, and for a moment doc-gen's memory",
    why: "Encrypted at rest with a key the court controls, and in transit everywhere. Only the API reads the case data. Doc-gen receives the details it needs for one document over the private network and keeps none of them. Answers never appear in a URL, a queue message or a log line. Decide how long the court must keep them, and delete or anonymise after that.",
  },
  {
    label: "Generated documents",
    use: "a private S3 bucket",
    why: "Encrypted and versioned, with Block Public Access on. Staff download through a link the API creates after checking their role, valid for a few minutes. Every download is written to the audit trail.",
  },
  {
    label: "The court's credentials",
    use: "Secrets Manager",
    why: "Readable by the e-filing service's role and by nobody else, people included. Delivered to the task when it starts. Never in a repository, an image or a workflow file.",
  },
  {
    label: "Staff sign-ins",
    use: "the court's identity provider",
    why: "Staff sign in with single sign-on and a second factor. The dashboard holds a session, never a password. The API checks the staff member's role on every request, so hiding a button is never the only protection.",
  },
  {
    label: "Emails to the citizen",
    use: "the citizen's mailbox, outside your control",
    why: "Today the documents travel inside the email as attached files. Once sent, a copy sits in the mailbox for good, and anyone who can open that mailbox can read the whole petition. For a protection order that person may be the one the applicant fears. The alternative is an email that contains no documents, only a link: the applicant opens it, enters the reference number, and downloads the files from the portal. The documents then never leave your bucket, the link can expire, and every download is recorded. It costs the applicant one extra step. This system sends attachments, and can move to links later without changing how documents are made or stored.",
  },
  {
    label: "Logs and metrics",
    use: "CloudWatch",
    why: "Every log line carries the submission ID so one filing can be followed across all services, and never the content. Logs have a retention period and are readable by the operations team only.",
  },
  {
    label: "Backups",
    use: "DocumentDB backups and S3 versions",
    why: "A backup is a full copy of the sensitive data, so it gets the same encryption and the same access rules. Restoring is practised on a schedule, because an untested backup is a hope.",
  },
];

export function DataPicker() {
  return <SituationPicker situations={DATA} />;
}
