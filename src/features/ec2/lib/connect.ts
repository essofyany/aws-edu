import type { Check } from "@/components/check-list";

export type ConnectMethod = "ssh" | "ssm";

export interface ConnectSetup {
  publicIp: boolean;
  sgAllowsSsh: boolean;
  hasKey: boolean;
  instanceRole: boolean;
  outbound: boolean;
}

type Rule = (s: ConnectSetup) => Check;

const RULES: Record<ConnectMethod, Rule[]> = {
  ssh: [
    (s) => ({
      id: "address",
      question: "Can your laptop reach the instance?",
      ok: s.publicIp,
      detail: s.publicIp
        ? "Yes. It has a public IP in a public subnet."
        : "No. With only a private address you would need a VPN or a jump host first.",
    }),
    (s) => ({
      id: "port",
      question: "Does the security group allow port 22 from your address?",
      ok: s.sgAllowsSsh,
      detail: s.sgAllowsSsh
        ? "Yes. An inbound rule lets SSH in from your IP."
        : "No. The connection attempt is dropped silently and your terminal just hangs.",
    }),
    (s) => ({
      id: "key",
      question: "Do you hold the private key of the instance's key pair?",
      ok: s.hasKey,
      detail: s.hasKey
        ? "Yes. The server checks it against the public key it was launched with."
        : "No. AWS only stores the public half. A lost private key cannot be downloaded again.",
    }),
  ],
  ssm: [
    (s) => ({
      id: "role",
      question: "Does the instance have a role that allows Systems Manager?",
      ok: s.instanceRole,
      detail: s.instanceRole
        ? "Yes. The agent on the instance uses the role to register itself."
        : "No. Without an instance role the agent cannot talk to the service.",
    }),
    (s) => ({
      id: "outbound",
      question: "Can the instance reach the Systems Manager service?",
      ok: s.outbound,
      detail: s.outbound
        ? "Yes, outbound, through a NAT gateway, an internet gateway or a VPC endpoint. Nothing inbound is needed."
        : "No. The agent has no path out, so the session can never be set up.",
    }),
    () => ({
      id: "iam",
      question: "Are you allowed to start a session?",
      ok: true,
      detail:
        "Yes. Your own IAM permissions decide this, and every session is logged.",
    }),
  ],
};

/** Walks the requirements of a connection method and stops at the first one missing. */
export function canConnect(
  method: ConnectMethod,
  setup: ConnectSetup,
): { ok: boolean; checks: Check[] } {
  const checks: Check[] = [];
  for (const rule of RULES[method]) {
    const check = rule(setup);
    checks.push(check);
    if (!check.ok) return { ok: false, checks };
  }
  return { ok: true, checks };
}
