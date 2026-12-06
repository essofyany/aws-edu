export type NetNode =
  | "internet"
  | "cloudfront"
  | "alb"
  | "portal"
  | "dashboard"
  | "api"
  | "docgen"
  | "efiling"
  | "email"
  | "documentdb"
  | "aws"
  | "court"
  | "mail";

export const NET_NODES: readonly { id: NetNode; name: string }[] = [
  { id: "internet", name: "Anyone on the internet" },
  { id: "cloudfront", name: "CloudFront" },
  { id: "alb", name: "Load balancer" },
  { id: "portal", name: "Portal" },
  { id: "dashboard", name: "Dashboard" },
  { id: "api", name: "API" },
  { id: "docgen", name: "Doc-gen" },
  { id: "efiling", name: "E-filing service" },
  { id: "email", name: "Email service" },
  { id: "documentdb", name: "Case database" },
  { id: "aws", name: "AWS services (S3, SQS, Secrets Manager)" },
  { id: "court", name: "Court e-filing system" },
  { id: "mail", name: "Mail provider" },
];

interface Rule {
  from: NetNode;
  to: NetNode;
  port: number;
  why: string;
}

const TASKS: readonly NetNode[] = [
  "portal",
  "dashboard",
  "api",
  "docgen",
  "efiling",
  "email",
];

/** Every connection the security groups allow. Anything not listed is refused. */
export const RULES: readonly Rule[] = [
  {
    from: "internet",
    to: "cloudfront",
    port: 443,
    why: "CloudFront is the public entrance, HTTPS only, with the firewall in front.",
  },
  {
    from: "cloudfront",
    to: "alb",
    port: 443,
    why: "The load balancer's security group accepts CloudFront's VPC origin and nothing else.",
  },
  {
    from: "alb",
    to: "portal",
    port: 3000,
    why: "The portal's security group names the load balancer's security group as its only source.",
  },
  {
    from: "alb",
    to: "dashboard",
    port: 3000,
    why: "Same rule as the portal: the load balancer only.",
  },
  {
    from: "alb",
    to: "api",
    port: 3000,
    why: "The API accepts traffic from the load balancer only.",
  },
  {
    from: "portal",
    to: "alb",
    port: 443,
    why: "Server-side rendering calls the API through the load balancer, like any other caller.",
  },
  {
    from: "dashboard",
    to: "alb",
    port: 443,
    why: "The dashboard's server calls the API through the load balancer.",
  },
  {
    from: "api",
    to: "docgen",
    port: 3000,
    why: "Doc-gen's security group names the API's security group as its only source. The call stays inside the VPC.",
  },
  {
    from: "api",
    to: "documentdb",
    port: 27017,
    why: "The database's security group names the API's security group as its only source.",
  },
  {
    from: "efiling",
    to: "documentdb",
    port: 27017,
    why: "Allowed for the filing ledger. Its database user can read and write that one collection and cannot see a single case.",
  },
  {
    from: "efiling",
    to: "court",
    port: 443,
    why: "The e-filing service's outbound rule allows the court's address, through the NAT gateway.",
  },
  {
    from: "email",
    to: "mail",
    port: 443,
    why: "The email service's outbound rule allows the mail provider, through the NAT gateway.",
  },
  ...TASKS.map((from) => ({
    from,
    to: "aws" as const,
    port: 443,
    why: "Through private VPC endpoints, without touching the internet. What the service may do once there is decided by its IAM role.",
  })),
];

const DENIED: Partial<Record<NetNode, string>> = {
  documentdb:
    "The database accepts connections from the API and from the e-filing service's ledger only, and sits in subnets with no route in or out.",
  docgen:
    "Doc-gen accepts requests from the API only. Nothing else has a reason to ask for a document.",
  efiling:
    "The e-filing service accepts no inbound connections. Work reaches it through its queue.",
  email:
    "The email service accepts no inbound connections. Work reaches it through its queue.",
  court:
    "Only the e-filing service has an outbound rule for the court's address.",
  mail: "Only the email service has an outbound rule for the mail provider.",
  alb: "The load balancer has no public address and accepts CloudFront, the portal and the dashboard only.",
  api: "The API accepts traffic from the load balancer only. Everything else goes through that door.",
  portal: "The portal accepts traffic from the load balancer only.",
  dashboard: "The dashboard accepts traffic from the load balancer only.",
};

export interface Connection {
  allowed: boolean;
  port?: number;
  why: string;
}

/** Can `from` open a connection to `to`? Security groups allow by rule and refuse the rest. */
export function canConnect(from: NetNode, to: NetNode): Connection {
  const rule = RULES.find((r) => r.from === from && r.to === to);
  if (rule) return { allowed: true, port: rule.port, why: rule.why };
  return {
    allowed: false,
    why:
      from === "internet"
        ? "Nothing inside the VPC has a public address. The only thing the internet can reach is CloudFront."
        : (DENIED[to] ?? "No security group rule allows it, so it is refused."),
  };
}
