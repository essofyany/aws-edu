export type Zone =
  | "people"
  | "edge"
  | "apps"
  | "async"
  | "workers"
  | "data"
  | "outside"
  | "ops";

export interface Part {
  id: string;
  name: string;
  /** The AWS service it runs on, or what it is. */
  aws: string;
  zone: Zone;
  does: string;
  reliability: string;
  security: string;
}

export const ZONES: readonly { id: Zone; title: string; note: string }[] = [
  { id: "people", title: "People", note: "outside AWS" },
  { id: "edge", title: "Edge", note: "global, in front of everything" },
  { id: "apps", title: "Entry and apps", note: "private subnets, three zones" },
  { id: "async", title: "Queues and events", note: "where work waits safely" },
  {
    id: "workers",
    title: "Services behind the API",
    note: "private subnets, never reached from outside",
  },
  { id: "data", title: "Data", note: "isolated, encrypted" },
  { id: "outside", title: "Way out", note: "one controlled exit" },
  { id: "ops", title: "Operations", note: "watching and shipping" },
];

export const PARTS: readonly Part[] = [
  {
    id: "citizen",
    name: "Citizen",
    aws: "a browser, anywhere",
    zone: "people",
    does: "Answers a legal interview on the portal, for a divorce or a protection order, and submits it.",
    reliability:
      "Must get a clear answer: received, with a reference number. Never a spinner that ends in doubt.",
    security:
      "May be in danger. What they type is among the most sensitive data a system can hold.",
  },
  {
    id: "staff",
    name: "Court staff",
    aws: "a browser, anywhere",
    zone: "people",
    does: "Configure interviews, read analytics, update cases and submission statuses in the dashboard.",
    reliability:
      "Need to see what is stuck and act on it, including filings set aside after repeated failures.",
    security:
      "Sign in with single sign-on and a second factor. Every change they make is written to an audit trail.",
  },
  {
    id: "route53",
    name: "DNS",
    aws: "Route 53",
    zone: "edge",
    does: "Turns portal.court.example and dashboard.court.example into the address of the CloudFront distribution.",
    reliability:
      "Answers from many locations worldwide. Alias records follow CloudFront with nothing to maintain.",
    security:
      "Holds the validation records for the certificates. Lock the hosted zone down: whoever edits DNS can redirect the court's visitors.",
  },
  {
    id: "cloudfront",
    name: "Edge and firewall",
    aws: "CloudFront with AWS WAF",
    zone: "edge",
    does: "The only public entrance. Serves cached static files, forwards pages and API calls to the load balancer, and filters requests on the way in.",
    reliability:
      "Absorbs traffic spikes and floods at the edge, long before they reach a task. Static files are served even if the origin is busy.",
    security:
      "HTTPS only, with managed firewall rules on everything. Both sites are reachable from the internet, so the dashboard's sign-in pages get a strict rate limit against password guessing.",
  },
  {
    id: "alb",
    name: "Load balancer",
    aws: "Application Load Balancer (internal)",
    zone: "apps",
    does: "Routes by hostname and path to the portal, the dashboard or the API, and only to healthy tasks.",
    reliability:
      "Spans three zones and health-checks every task. A dead task stops receiving traffic within seconds.",
    security:
      "Has no public address. CloudFront reaches it through a VPC origin, so there is no way around the firewall.",
  },
  {
    id: "portal",
    name: "Portal",
    aws: "ECS service on Fargate (Next.js)",
    zone: "apps",
    does: "The public website. Renders the legal interviews and sends the answers to the API.",
    reliability:
      "Three tasks, one per zone, scaling on load. It holds no data, so any task can be replaced at any time.",
    security:
      "The most exposed code in the system, so it is trusted with nothing: no database access, no secrets, no AWS permissions.",
  },
  {
    id: "dashboard",
    name: "Dashboard",
    aws: "ECS service on Fargate (Next.js)",
    zone: "apps",
    does: "The private interface for court staff. Everything it shows and changes goes through the API.",
    reliability:
      "Two tasks in two zones. Staff can work through a zone failure.",
    security:
      "Reachable from the internet, so sign-in is its whole front line: single sign-on, a second factor and short sessions. Like the portal, it has no access of its own to data, and the API checks the staff member's role on every request.",
  },
  {
    id: "api",
    name: "API",
    aws: "ECS service on Fargate (NestJS)",
    zone: "apps",
    does: "The core. Validates and stores submissions, serves the dashboard, and runs the background job that gets the documents made. The only part that reads or writes cases.",
    reliability:
      "Three tasks across zones. It answers the citizen as soon as the submission is safely stored. Calling doc-gen happens afterwards, in a job taken from a queue, so a slow or failed call can simply be tried again.",
    security:
      "Checks who is asking on every request. Staff roles decide what the dashboard may read or change. It never logs interview answers.",
  },
  {
    id: "documentdb",
    name: "Case database",
    aws: "DocumentDB",
    zone: "data",
    does: "Stores interviews, cases, submissions and their status, and the audit trail.",
    reliability:
      "A primary and two replicas in three zones, six copies of the data. Failover is automatic. Backups allow a restore to any minute of the last 35 days.",
    security:
      "In isolated subnets with no route to the internet. Accepts connections from the API, and from the e-filing service with a database user that can touch its ledger collection and nothing else. Encrypted at rest and in transit.",
  },
  {
    id: "docqueue",
    name: "Documents queue",
    aws: "SQS queue with a dead-letter queue",
    zone: "async",
    does: "Holds one job per submission: get the documents for this case made. The API takes these jobs itself, in the background.",
    reliability:
      "If the call to doc-gen fails, the job returns here and is tried again with growing pauses. Jobs are taken a few at a time, so a burst of submissions cannot overwhelm doc-gen's single instance.",
    security:
      "Encrypted. Only the API may send and receive. A job carries the submission ID, never the answers.",
  },
  {
    id: "events",
    name: "Submission events",
    aws: "SNS topic",
    zone: "async",
    does: "Announces what happened to a submission: documents ready, filing accepted, filing rejected. Each listener gets its own copy.",
    reliability:
      "The publisher does not know or wait for its listeners. Adding a new consumer changes nothing upstream.",
    security:
      "Only the API and the e-filing service may publish. Subscriptions are filtered, so each queue receives only the events it needs.",
  },
  {
    id: "efilingqueue",
    name: "E-filing queue",
    aws: "SQS queue with a dead-letter queue",
    zone: "async",
    does: "Holds every filing that is ready to go to the court.",
    reliability:
      "The most important buffer in the system. The court can be down for days and nothing is lost. An alarm fires when anything waits too long.",
    security: "Encrypted. Only the e-filing service may receive from it.",
  },
  {
    id: "emailqueue",
    name: "Email queue",
    aws: "SQS queue with a dead-letter queue",
    zone: "async",
    does: "Holds every email to send: confirmations, and the court's answer.",
    reliability:
      "Separate from filing on purpose. A mail outage delays emails and touches nothing else.",
    security: "Encrypted. Only the email service may receive from it.",
  },
  {
    id: "statusqueue",
    name: "Status queue",
    aws: "SQS queue",
    zone: "async",
    does: "Carries every event back to the API, which records the new status of the submission.",
    reliability:
      "Lets the dashboard show the truth: waiting for documents, with the court, accepted, needs attention.",
    security:
      "The services report through this queue so that none of them needs access to the case data.",
  },
  {
    id: "docgen",
    name: "Doc-gen",
    aws: "one EC2 instance with an EBS volume (PocketBase and Fastify)",
    zone: "workers",
    does: "Generates documents on demand from the court's prepared DOCX templates. The API sends the submission details and a format, PDF or DOCX. Doc-gen fills the template's placeholders with those details and answers with the finished document.",
    reliability:
      "PocketBase keeps its data in a file on local disk, so this cannot run as two copies. Because it is called from a queue job, its downtime is a delay and not a failure. The volume, which holds the templates, is snapshotted daily, and an Auto Scaling group of one replaces a failed instance.",
    security:
      "Accepts requests from the API only, on a private address. It keeps nothing it is sent and has no access to the database, the bucket or any queue. Engineers reach the PocketBase admin through Session Manager.",
  },
  {
    id: "efiling",
    name: "E-filing service",
    aws: "ECS service on Fargate",
    zone: "workers",
    does: "Takes a ready filing, reads its documents from S3 and submits it to the court's e-filing system. Reports the court's answer.",
    reliability:
      "Two tasks in two zones. It keeps a ledger with one record per submission ID, written before anything is sent. A submission already filed is skipped, and one whose last attempt has no recorded answer is never sent again on a guess.",
    security:
      "The only part that holds the court's credentials, and the only one allowed to connect to the court's address.",
  },
  {
    id: "email",
    name: "Email service",
    aws: "ECS service on Fargate",
    zone: "workers",
    does: "Sends the confirmation and the court's answer to the citizen, with the documents attached.",
    reliability:
      "Two tasks. Retries a failed send. A message that keeps failing is set aside for a person to look at.",
    security:
      "The only part that holds the mail provider's key. It can read documents and cannot write or delete them.",
  },
  {
    id: "s3",
    name: "Document store",
    aws: "S3 bucket",
    zone: "data",
    does: "Keeps every generated document, stored once by the API. The e-filing and email services read the same files, and staff download through short-lived links.",
    reliability:
      "Versioned, so a document that is overwritten or deleted can be brought back.",
    security:
      "Private, with Block Public Access on. Encrypted with a key the court controls. Each service gets read or write, never both unless it needs both.",
  },
  {
    id: "secrets",
    name: "Secrets",
    aws: "Secrets Manager",
    zone: "data",
    does: "Holds the database password, the court's credentials, the mail key and the PocketBase admin password.",
    reliability:
      "A secret is delivered to a task when it starts. Rotating one means a new deployment, which the pipeline does without downtime.",
    security:
      "No secret lives in code, an image or a workflow file. Each can be read by exactly one service, and every read is recorded.",
  },
  {
    id: "nat",
    name: "Exit",
    aws: "NAT gateway in every zone, with fixed addresses",
    zone: "outside",
    does: "The only way from the private subnets to the internet, used to reach the court and the mail provider.",
    reliability: "One per zone, so losing a zone does not cut the others off.",
    security:
      "Outbound only. Its addresses never change, so the court can allow exactly those and refuse everyone else.",
  },
  {
    id: "court",
    name: "Court e-filing system",
    aws: "outside AWS, run by the court",
    zone: "outside",
    does: "Receives the filing and the documents, and answers accepted or rejected.",
    reliability:
      "Not yours to control. Assume it will be slow, down for maintenance, and occasionally wrong. The design must not depend on its uptime.",
    security:
      "Accepts requests from your fixed addresses, with credentials only the e-filing service holds.",
  },
  {
    id: "mail",
    name: "Mail provider",
    aws: "outside the VPC",
    zone: "outside",
    does: "Delivers the emails.",
    reliability:
      "Also not yours to control. Bounces and delays are normal, which is why sending is retried and never blocks a filing.",
    security:
      "Email is the least private channel in the system. See the note on attachments in the data chapter.",
  },
  {
    id: "cloudwatch",
    name: "Monitoring",
    aws: "CloudWatch and CloudTrail",
    zone: "ops",
    does: "Collects logs and metrics from every part, raises alarms, and records every change made to the AWS account.",
    reliability:
      "Alarms on what matters: a filing in a dead-letter queue, a message waiting too long, errors at the load balancer, a failed deployment.",
    security:
      "Logs carry the submission ID, never the answers. The audit trail is stored where the people it audits cannot delete it.",
  },
  {
    id: "pipeline",
    name: "Deploy pipeline",
    aws: "GitHub Actions, ECR and ECS deployments",
    zone: "ops",
    does: "Builds an image for each service, pushes it to ECR and rolls it out.",
    reliability:
      "Rolling updates with the circuit breaker: a release that fails its health checks is undone automatically.",
    security:
      "Logs in with OIDC, no stored keys. One narrow role per service and environment. Production waits for an approval.",
  },
];

export interface Link {
  from: string;
  to: string;
  /** What travels along it. */
  via: string;
}

export const LINKS: readonly Link[] = [
  { from: "citizen", to: "route53", via: "looks up the name" },
  { from: "citizen", to: "cloudfront", via: "HTTPS" },
  { from: "staff", to: "cloudfront", via: "HTTPS, after signing in" },
  { from: "route53", to: "cloudfront", via: "alias record" },
  { from: "cloudfront", to: "alb", via: "VPC origin" },
  { from: "alb", to: "portal", via: "pages" },
  { from: "alb", to: "dashboard", via: "pages" },
  { from: "alb", to: "api", via: "/api/*" },
  { from: "api", to: "documentdb", via: "reads and writes" },
  { from: "api", to: "docqueue", via: "one job per submission" },
  { from: "api", to: "s3", via: "stores documents, makes download links" },
  {
    from: "api",
    to: "docgen",
    via: "submission details and a format in, a document out",
  },
  { from: "api", to: "events", via: "documents ready" },
  { from: "docqueue", to: "api", via: "job, taken in the background" },
  { from: "events", to: "efilingqueue", via: "documents ready" },
  { from: "events", to: "emailqueue", via: "documents ready, court's answer" },
  { from: "events", to: "statusqueue", via: "everything" },
  { from: "efilingqueue", to: "efiling", via: "filing" },
  { from: "efiling", to: "s3", via: "reads documents" },
  { from: "efiling", to: "documentdb", via: "its filing ledger, nothing else" },
  { from: "efiling", to: "nat", via: "HTTPS out" },
  { from: "efiling", to: "events", via: "accepted or rejected" },
  { from: "emailqueue", to: "email", via: "email to send" },
  { from: "email", to: "s3", via: "reads attachments" },
  { from: "email", to: "nat", via: "HTTPS out" },
  { from: "statusqueue", to: "api", via: "status updates" },
  { from: "nat", to: "court", via: "from fixed addresses" },
  { from: "nat", to: "mail", via: "HTTPS" },
  { from: "secrets", to: "api", via: "database password" },
  { from: "secrets", to: "efiling", via: "court credentials" },
  { from: "secrets", to: "email", via: "mail key" },
  { from: "secrets", to: "docgen", via: "admin password" },
  { from: "cloudwatch", to: "efilingqueue", via: "alarm on waiting filings" },
  { from: "cloudwatch", to: "api", via: "logs and metrics" },
  { from: "pipeline", to: "portal", via: "deploys" },
  { from: "pipeline", to: "api", via: "deploys" },
  { from: "pipeline", to: "efiling", via: "deploys" },
];

export function partById(id: string): Part {
  const part = PARTS.find((p) => p.id === id);
  if (!part) throw new Error(`Unknown part: ${id}`);
  return part;
}

/** Every part directly connected to this one, in either direction. */
export function neighbors(id: string): string[] {
  const found = new Set<string>();
  for (const link of LINKS) {
    if (link.from === id) found.add(link.to);
    if (link.to === id) found.add(link.from);
  }
  return [...found];
}

/** The links that touch a part, for describing what flows in and out. */
export function linksOf(id: string): Link[] {
  return LINKS.filter((link) => link.from === id || link.to === id);
}
