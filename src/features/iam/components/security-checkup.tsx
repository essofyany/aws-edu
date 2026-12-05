import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The root user has no MFA",
    fix: "Turn on MFA",
    why: "Root can do anything, including closing the account. A stolen password alone should never be enough.",
  },
  {
    issue: "The root user has an access key",
    fix: "Delete the key",
    why: "A root access key is a permanent, all-powerful secret. Almost nothing needs it. Use an admin role for daily work.",
  },
  {
    issue: 'Four people share the user "dev-team"',
    fix: "Give each person an identity",
    why: "With a shared login you cannot tell who did what, and you cannot remove one person without locking out the rest.",
  },
  {
    issue: "Youssef, an auditor, has AdministratorAccess",
    fix: "Replace with read-only",
    why: "Least privilege: grant only what the job needs. If his credentials leak, the damage is limited to reading.",
  },
  {
    issue: "An access key has not been rotated in 412 days",
    fix: "Rotate, or switch to a role",
    why: "The longer a key lives, the more places it has been copied to. Short-lived credentials from roles remove the problem.",
  },
  {
    issue: "Policies are attached to 14 individual users",
    fix: "Move them to groups",
    why: "Per-user policies drift apart. Groups keep people with the same job on the same permissions, and make offboarding one step.",
  },
];

export function SecurityCheckup() {
  return <Checkup findings={FINDINGS} />;
}
