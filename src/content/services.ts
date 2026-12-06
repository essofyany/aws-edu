export interface ServiceEntry {
  slug: string;
  name: string;
  fullName: string;
  blurb: string;
  ready: boolean;
}

// Add a service here, then build its page under src/app/<slug> and
// its lesson under src/features/<slug>.
export const SERVICES: readonly ServiceEntry[] = [
  {
    slug: "iam",
    name: "IAM",
    fullName: "Identity and Access Management",
    blurb:
      "Who can do what, on which thing. Users, groups, roles, policies and credentials.",
    ready: true,
  },
  {
    slug: "vpc",
    name: "VPC",
    fullName: "Virtual Private Cloud",
    blurb:
      "Can this packet get from here to there. Zones, subnets, route tables, gateways and firewalls.",
    ready: true,
  },
  {
    slug: "ec2",
    name: "EC2",
    fullName: "Elastic Compute Cloud",
    blurb:
      "What survives when I press this button. Instance types, disks, the lifecycle, pricing and scaling.",
    ready: true,
  },
  {
    slug: "s3",
    name: "S3",
    fullName: "Simple Storage Service",
    blurb:
      "Who can open this file. Buckets, keys, versioning, storage classes and access.",
    ready: true,
  },
  {
    slug: "containers",
    name: "Containers",
    fullName: "ECR, ECS and Fargate",
    blurb:
      "Will my task start, and stay up. Images, task definitions, services, deployments and capacity.",
    ready: true,
  },
  {
    slug: "traffic",
    name: "Traffic",
    fullName: "Route 53, ACM and load balancers",
    blurb:
      "Where does this request end up. DNS records, routing policies, certificates, rules and health checks.",
    ready: true,
  },
  {
    slug: "secrets",
    name: "Secrets",
    fullName: "Secrets Manager, Parameter Store and KMS",
    blurb:
      "Who can see this password. Where secrets leak, how they reach a task, and rotation.",
    ready: true,
  },
  {
    slug: "observability",
    name: "Observability",
    fullName: "CloudWatch and CloudTrail",
    blurb:
      "Can I see this, or am I blind. Metrics, logs, alarms, and what each service does not show.",
    ready: true,
  },
  {
    slug: "documentdb",
    name: "DocumentDB",
    fullName: "Amazon DocumentDB, for MongoDB users",
    blurb:
      "Will my MongoDB app still work. How it is built, connecting, compatibility and migration.",
    ready: true,
  },
  {
    slug: "messaging",
    name: "Messaging",
    fullName: "SQS, SNS and EventBridge",
    blurb:
      "What happens to a message when something breaks. Queues, retries, fan-out, event rules and workers.",
    ready: true,
  },
  {
    slug: "pipeline",
    name: "Pipeline",
    fullName: "Deploying with GitHub Actions",
    blurb:
      "What reaches production when I push. Keyless login, image tags, revisions, rollbacks and the deploy role.",
    ready: true,
  },
  {
    slug: "lambda",
    name: "Lambda",
    fullName: "AWS Lambda",
    blurb:
      "Should this be a function or a container? Handlers, failures, cold starts, cost, limits and concurrency.",
    ready: true,
  },
  {
    slug: "cloudfront",
    name: "CloudFront",
    fullName: "Amazon CloudFront",
    blurb:
      "Who answers this request, the edge or the origin? Caching, cache keys, TTLs, private origins and releases.",
    ready: true,
  },
  {
    slug: "capstone",
    name: "Capstone",
    fullName: "Front door of the court",
    blurb:
      "Every service working together in one real system, built so that a court filing cannot be lost.",
    ready: true,
  },
];
