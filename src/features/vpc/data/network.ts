import type { InstanceId, NodeId } from "../lib/packet-trace";

export const VPC_CIDR = "10.0.0.0/16";
export const REGION = "eu-west-1";

export const NODES: Record<
  NodeId,
  { label: string; subject: string; address: string }
> = {
  internet: {
    label: "an internet user",
    subject: "An internet user",
    address: "198.51.100.9",
  },
  web: {
    label: "the web server",
    subject: "The web server",
    address: "10.0.1.10",
  },
  app: {
    label: "the app server",
    subject: "The app server",
    address: "10.0.11.10",
  },
  db: { label: "the database", subject: "The database", address: "10.0.21.10" },
};

export const NODE_IDS = Object.keys(NODES) as NodeId[];

export type SubnetKind = "public" | "private" | "isolated";

export interface Subnet {
  id: string;
  name: string;
  cidr: string;
  az: "a" | "b";
  kind: SubnetKind;
  holds: readonly string[];
  routes: readonly (readonly [string, string])[];
  why: string;
}

const LOCAL = [VPC_CIDR, "local"] as const;

function tier(
  name: string,
  kind: SubnetKind,
  third: readonly [number, number],
  holds: readonly [string[], string[]],
  defaultRoute: string | null,
  why: string,
): Subnet[] {
  return (["a", "b"] as const).map((az, i) => ({
    id: `${name}-${az}`,
    name: `${name}-${az}`,
    cidr: `10.0.${third[i]}.0/24`,
    az,
    kind,
    holds: holds[i],
    routes: defaultRoute
      ? [LOCAL, ["0.0.0.0/0", defaultRoute.replace("{az}", az)]]
      : [LOCAL],
    why,
  }));
}

export const SUBNETS: readonly Subnet[] = [
  ...tier(
    "public",
    "public",
    [1, 2],
    [
      ["Web server", "NAT gateway"],
      ["Web server", "NAT gateway"],
    ],
    "igw-0a1b (internet gateway)",
    "Its default route points at the internet gateway. That one line is what makes a subnet public.",
  ),
  ...tier(
    "app",
    "private",
    [11, 12],
    [["App server"], ["App server"]],
    "nat-{az} (NAT gateway in public-{az})",
    "Its default route points at a NAT gateway, so servers can reach out for updates but nobody outside can reach in.",
  ),
  ...tier(
    "data",
    "isolated",
    [21, 22],
    [["Database (primary)"], ["Database (standby)"]],
    null,
    "It has only the local route. Nothing here can talk to the internet in either direction, which is what you want for a database.",
  ),
];

export const INSTANCE_SUBNET: Record<InstanceId, string> = {
  web: "public-a",
  app: "app-a",
  db: "data-a",
};
