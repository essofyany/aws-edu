export type NodeId = "internet" | "web" | "app" | "db";
export type InstanceId = Exclude<NodeId, "internet">;

export interface NetworkConfig {
  igwAttached: boolean;
  publicRouteToIgw: boolean;
  webHasPublicIp: boolean;
  natGateway: boolean;
  privateRouteToNat: boolean;
  webSgAllowsHttps: boolean;
  appSgAllowsWeb: boolean;
  dbSgAllowsApp: boolean;
}

export const DEFAULT_NETWORK: NetworkConfig = {
  igwAttached: true,
  publicRouteToIgw: true,
  webHasPublicIp: true,
  natGateway: true,
  privateRouteToNat: true,
  webSgAllowsHttps: true,
  appSgAllowsWeb: true,
  dbSgAllowsApp: true,
};

export type HopId =
  | "igw"
  | "public-ip"
  | "public-route"
  | "private-route"
  | "nat"
  | "local"
  | "sg";

export interface Hop {
  id: HopId;
  question: string;
  ok: boolean;
  detail: string;
}

export interface TraceResult {
  reached: boolean;
  hops: Hop[];
}

const NAMES: Record<InstanceId, string> = {
  web: "The web server",
  app: "The app server",
  db: "The database",
};

type Check = (c: NetworkConfig) => Hop;

const igw: Check = (c) => ({
  id: "igw",
  question: "Is an internet gateway attached to the VPC?",
  ok: c.igwAttached,
  detail: c.igwAttached
    ? "Yes. The VPC has a door to the internet."
    : "No. Without an internet gateway, nothing enters or leaves the VPC.",
});

const publicRoute =
  (who: string): Check =>
  (c) => ({
    id: "public-route",
    question: "Does the public subnet route 0.0.0.0/0 to the internet gateway?",
    ok: c.publicRouteToIgw,
    detail: c.publicRouteToIgw
      ? `Yes. ${who} can send packets out through the gateway.`
      : "No. The subnet has no default route, so packets for the internet are dropped. It is not really public.",
  });

const publicIp =
  (target: InstanceId): Check =>
  (c) => {
    const ok = target === "web" && c.webHasPublicIp;
    return {
      id: "public-ip",
      question: `Does ${NAMES[target].toLowerCase()} have a public IP address?`,
      ok,
      detail: ok
        ? "Yes. The internet gateway maps it to the private address."
        : target === "web"
          ? "No. With only a private address (10.x), the internet has nothing to aim at."
          : "No. It lives in a private subnet with only a private address. A NAT gateway does not help here: it only lets connections go out.",
    };
  };

const privateRoute: Check = (c) => ({
  id: "private-route",
  question: "Does the private subnet route 0.0.0.0/0 to a NAT gateway?",
  ok: c.privateRouteToNat,
  detail: c.privateRouteToNat
    ? "Yes. Internet-bound packets are handed to the NAT gateway."
    : "No. The private subnet has no default route, so the packet has nowhere to go.",
});

const nat: Check = (c) => ({
  id: "nat",
  question: "Does the NAT gateway exist?",
  ok: c.natGateway,
  detail: c.natGateway
    ? "Yes. It swaps the private source address for its own public one."
    : "No. The route points at a gateway that is not there (a blackhole route).",
});

const local: Check = () => ({
  id: "local",
  question: "Is there a route inside the VPC?",
  ok: true,
  detail:
    "Yes, always. Every route table has a local route that covers the whole VPC.",
});

const securityGroup =
  (from: NodeId, to: InstanceId): Check =>
  (c) => {
    const ok =
      to === "web"
        ? c.webSgAllowsHttps
        : to === "app"
          ? from === "web" && c.appSgAllowsWeb
          : from === "app" && c.dbSgAllowsApp;
    const trusted = to === "app" ? "the web tier" : "the app tier";
    return {
      id: "sg",
      question: `Does the security group on ${NAMES[to].toLowerCase()} allow it in?`,
      ok,
      detail: ok
        ? "Yes. An inbound rule matches, and the reply is allowed back automatically."
        : to === "web"
          ? "No. No inbound rule allows HTTPS, and anything not allowed is dropped."
          : `No. Its security group only accepts traffic from ${trusted}.`,
    };
  };

function checksFor(from: NodeId, to: NodeId): Check[] {
  if (from === to) return [];
  if (from === "internet") {
    const target = to as InstanceId;
    return [
      igw,
      publicIp(target),
      publicRoute(NAMES[target]),
      securityGroup(from, target),
    ];
  }
  if (to === "internet") {
    return from === "web"
      ? [publicRoute(NAMES.web), publicIp("web"), igw]
      : [privateRoute, nat, publicRoute("The NAT gateway"), igw];
  }
  return [local, securityGroup(from, to)];
}

/** Walks the packet hop by hop and stops at the first check that fails. */
export function trace(
  config: NetworkConfig,
  from: NodeId,
  to: NodeId,
): TraceResult {
  const hops: Hop[] = [];
  for (const check of checksFor(from, to)) {
    const hop = check(config);
    hops.push(hop);
    if (!hop.ok) return { reached: false, hops };
  }
  return { reached: true, hops };
}
