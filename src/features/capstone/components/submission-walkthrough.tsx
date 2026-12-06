import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Citizen", note: "on the portal" },
  { name: "API", note: "behind the edge" },
  { name: "Queues", note: "SQS and SNS" },
  { name: "Services", note: "doc-gen, e-filing, email" },
  { name: "Court", note: "outside AWS" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The citizen submits the interview",
    text: "The browser sends the answers to the portal's own address. CloudFront checks the request against the firewall rules and passes it through the load balancer to an API task.",
    wire: "POST https://portal.court.example/api/submissions   Idempotency-Key: 7f3a…",
  },
  {
    actor: 1,
    title: "The API saves two things together",
    text: "In one DocumentDB transaction it writes the submission and a record of the job that must follow. Either both exist or neither does. This is the moment the court takes responsibility for the filing.",
    wire: "transaction: insert submissions{status: received} + insert outbox{job: generate-documents}",
  },
  {
    actor: 1,
    title: "The API answers at once",
    text: "The citizen gets a reference number in well under a second. Nothing slow or fragile has happened yet, and nothing that happens later can take this answer back.",
    wire: '202 Accepted   {"reference": "FDC-2026-004217"}',
  },
  {
    actor: 2,
    title: "The job goes onto the documents queue",
    text: "The API sends the saved job to SQS and marks it as sent. If it crashes before doing so, the record is still there and is sent when a task comes back.",
    wire: "documents-queue: 1 waiting",
  },
  {
    actor: 1,
    title: "A background job asks doc-gen for the documents",
    text: "The API takes the job, reads the submission and sends doc-gen its details and a format, once for PDF and once for DOCX. Doc-gen fills the placeholders of the court's prepared template and answers each request with the finished document. The citizen is long gone, so a slow answer hurts nobody.",
    wire: 'POST http://docgen.internal/generate   {"format": "pdf", "submission": {…}}   →  200 application/pdf',
  },
  {
    actor: 1,
    title: "The API stores them and announces it",
    text: "Both files go into the private bucket, once, so that what is filed and what is emailed are the same bytes. Then the API publishes that the documents are ready and deletes the job. If doc-gen had failed, the job would have returned to the queue.",
    wire: "s3://court-documents/FDC-2026-004217/petition.pdf   publish DocumentsReady",
  },
  {
    actor: 2,
    title: "The event is copied to three queues",
    text: "The topic gives one copy to the e-filing queue, one to the email queue and one to the status queue. From here the three move independently.",
    wire: "efiling-queue: 1 · email-queue: 1 · status-queue: 1",
  },
  {
    actor: 3,
    title: "The e-filing service files with the court",
    text: "It first records the submission ID in its ledger, which a unique index allows only once. Then it reads the documents from S3 and sends them with the submission details, through the NAT gateway's fixed address. It deletes its message only after the court says yes.",
    wire: "POST court e-filing   client-reference: FDC-2026-004217",
  },
  {
    actor: 4,
    title: "The court accepts",
    text: "The court answers with its own case number. The e-filing service publishes that answer, and its part is done.",
    wire: '201 Created   {"caseNumber": "24-DR-01873"}   publish FilingAccepted',
  },
  {
    actor: 3,
    title: "The email service writes to the citizen",
    text: "It sends the confirmation when the documents are ready and the court's answer when it arrives, retrying on its own schedule. Meanwhile the API reads the status queue and records each step.",
    wire: "status: received → documents ready → filed → accepted",
  },
];

export function SubmissionWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
