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
    slug: "s3",
    name: "S3",
    fullName: "Simple Storage Service",
    blurb: "Buckets and objects.",
    ready: false,
  },
  {
    slug: "ec2",
    name: "EC2",
    fullName: "Elastic Compute Cloud",
    blurb: "Virtual servers.",
    ready: false,
  },
  {
    slug: "vpc",
    name: "VPC",
    fullName: "Virtual Private Cloud",
    blurb: "Your private network.",
    ready: false,
  },
  {
    slug: "lambda",
    name: "Lambda",
    fullName: "AWS Lambda",
    blurb: "Code without servers.",
    ready: false,
  },
];
