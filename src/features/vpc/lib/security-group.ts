import { ipInCidr } from "./cidr";

export interface InboundRule {
  port: number;
  /** Either an address range or another security group. */
  source: { cidr: string } | { group: string };
}

export interface Connection {
  port: number;
  fromIp: string;
  /** Security groups attached to the sender, if it lives in the VPC. */
  fromGroups?: readonly string[];
}

/**
 * Security groups only hold allow rules. Returns the rule that lets the
 * connection in, or undefined when none does (the default deny).
 */
export function sgAllows<R extends InboundRule>(
  rules: readonly R[],
  connection: Connection,
): R | undefined {
  return rules.find((rule) => {
    if (rule.port !== connection.port) return false;
    return "cidr" in rule.source
      ? ipInCidr(connection.fromIp, rule.source.cidr)
      : (connection.fromGroups ?? []).includes(rule.source.group);
  });
}
