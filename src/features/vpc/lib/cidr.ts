export interface CidrInfo {
  network: string;
  prefix: number;
  first: string;
  last: string;
  total: number;
  /** AWS reserves five addresses in every subnet. */
  awsUsable: number;
}

export interface Route {
  destination: string;
  target: string;
}

const AWS_RESERVED = 5;

export function ipToInt(ip: string): number {
  // Multiplication instead of bit shifts keeps the result unsigned.
  return ip.split(".").reduce((acc, octet) => acc * 256 + Number(octet), 0);
}

export function intToIp(value: number): string {
  return [24, 16, 8, 0]
    .map((shift) => Math.floor(value / 2 ** shift) % 256)
    .join(".");
}

function parse(cidr: string): { start: number; size: number; prefix: number } {
  const [ip, bits] = cidr.split("/");
  const prefix = Number(bits);
  const size = 2 ** (32 - prefix);
  const address = ipToInt(ip);
  return { start: address - (address % size), size, prefix };
}

export function cidrInfo(cidr: string): CidrInfo {
  const { start, size, prefix } = parse(cidr);
  const network = intToIp(start);
  return {
    network,
    prefix,
    first: network,
    last: intToIp(start + size - 1),
    total: size,
    awsUsable: Math.max(0, size - AWS_RESERVED),
  };
}

export function ipInCidr(ip: string, cidr: string): boolean {
  const { start, size } = parse(cidr);
  const address = ipToInt(ip);
  return address >= start && address < start + size;
}

/** Longest-prefix match, the rule every route table follows. */
export function matchRoute<R extends Route>(
  routes: readonly R[],
  ip: string,
): R | undefined {
  return routes
    .filter((r) => ipInCidr(ip, r.destination))
    .sort(
      (a, b) => parse(b.destination).prefix - parse(a.destination).prefix,
    )[0];
}
