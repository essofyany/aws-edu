import type { Effect, Policy, PolicyRequest } from "../lib/policy-engine";

export const ACCOUNT_ID = "123456789012";

export type PolicyName =
  | "ReadReports"
  | "DevDeploy"
  | "AuditRead"
  | "AdminAll"
  | "ProtectProd";
export type GroupName = "Developers" | "Auditors" | "Admins";
export type PersonId = "amina" | "youssef" | "sara";
export type RequestId = "read" | "upload" | "stop" | "delprod" | "mkuser";

export interface NamedPolicy extends Policy {
  name: PolicyName;
  effect: Effect;
  plain: string;
}

export const POLICIES: Record<PolicyName, NamedPolicy> = {
  ReadReports: {
    name: "ReadReports",
    effect: "Allow",
    plain: "Allow reading the reports bucket",
    statements: [
      {
        effect: "Allow",
        actions: ["s3:GetObject", "s3:ListBucket"],
        resources: ["arn:aws:s3:::acme-reports", "arn:aws:s3:::acme-reports/*"],
      },
    ],
  },
  DevDeploy: {
    name: "DevDeploy",
    effect: "Allow",
    plain: "Allow uploading reports, starting and stopping servers",
    statements: [
      {
        effect: "Allow",
        actions: ["s3:PutObject"],
        resources: ["arn:aws:s3:::acme-reports/*"],
      },
      {
        effect: "Allow",
        actions: ["ec2:StartInstances", "ec2:StopInstances"],
        resources: ["*"],
      },
    ],
  },
  AuditRead: {
    name: "AuditRead",
    effect: "Allow",
    plain: "Allow read-only on S3 and EC2",
    statements: [
      {
        effect: "Allow",
        actions: ["s3:Get*", "s3:List*", "ec2:Describe*"],
        resources: ["*"],
      },
    ],
  },
  AdminAll: {
    name: "AdminAll",
    effect: "Allow",
    plain: "Allow every action on everything",
    statements: [{ effect: "Allow", actions: ["*"], resources: ["*"] }],
  },
  ProtectProd: {
    name: "ProtectProd",
    effect: "Deny",
    plain: "Deny deleting anything in the production bucket",
    statements: [
      {
        effect: "Deny",
        actions: ["s3:Delete*"],
        resources: ["arn:aws:s3:::acme-prod/*"],
      },
    ],
  },
};

export const POLICY_NAMES = Object.keys(POLICIES) as PolicyName[];

export const S3_ONLY_BOUNDARY: Policy = {
  name: "S3OnlyBoundary",
  statements: [{ effect: "Allow", actions: ["s3:*"], resources: ["*"] }],
};

export interface SampleRequest extends PolicyRequest {
  id: RequestId;
  text: string;
}

export const REQUESTS: readonly SampleRequest[] = [
  {
    id: "read",
    text: "read a report",
    action: "s3:GetObject",
    resource: "arn:aws:s3:::acme-reports/q3.pdf",
  },
  {
    id: "upload",
    text: "upload a report",
    action: "s3:PutObject",
    resource: "arn:aws:s3:::acme-reports/q4.pdf",
  },
  {
    id: "stop",
    text: "stop a server",
    action: "ec2:StopInstances",
    resource: `arn:aws:ec2:eu-west-1:${ACCOUNT_ID}:instance/i-0abc123`,
  },
  {
    id: "delprod",
    text: "delete production data",
    action: "s3:DeleteObject",
    resource: "arn:aws:s3:::acme-prod/orders.db",
  },
  {
    id: "mkuser",
    text: "create a new user",
    action: "iam:CreateUser",
    resource: `arn:aws:iam::${ACCOUNT_ID}:user/newbie`,
  },
];

export function requestById(id: string): SampleRequest {
  return REQUESTS.find((r) => r.id === id) ?? REQUESTS[0];
}

export const GROUPS: Record<GroupName, readonly PolicyName[]> = {
  Developers: ["ReadReports", "DevDeploy", "ProtectProd"],
  Auditors: ["AuditRead"],
  Admins: ["AdminAll"],
};

export const GROUP_NAMES = Object.keys(GROUPS) as GroupName[];

export const PEOPLE: Record<PersonId, { name: string; job: string }> = {
  amina: { name: "Amina", job: "developer" },
  youssef: { name: "Youssef", job: "auditor" },
  sara: { name: "Sara", job: "admin" },
};

export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[];

export type Memberships = Record<PersonId, readonly GroupName[]>;

export const INITIAL_MEMBERSHIPS: Memberships = {
  amina: ["Developers"],
  youssef: ["Auditors"],
  sara: ["Admins"],
};

/** Policies a person inherits through their groups, de-duplicated. */
export function policiesFor(
  memberships: Memberships,
  person: PersonId,
): NamedPolicy[] {
  const names = new Set(memberships[person].flatMap((g) => GROUPS[g]));
  return [...names].map((n) => POLICIES[n]);
}
