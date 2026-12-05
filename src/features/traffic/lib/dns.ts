export type RecordType = "A" | "CNAME" | "Alias";
export type TargetKind = "ip" | "aws" | "domain";

export interface RecordQuestion {
  /** The top of the zone, such as acme.example, as opposed to api.acme.example. */
  apex: boolean;
  target: TargetKind;
}

export interface RecordOption {
  type: RecordType;
  ok: boolean;
  best: boolean;
  why: string;
}

/** Which record types can answer for a name, and which one to choose. */
export function recordOptions({
  apex,
  target,
}: RecordQuestion): RecordOption[] {
  const a: RecordOption = {
    type: "A",
    ok: target === "ip",
    best: target === "ip",
    why:
      target === "ip"
        ? "An A record maps a name straight to an IPv4 address. Exactly this case."
        : "An A record holds an IP address, and here the target is a name whose addresses can change.",
  };

  const cnameOk = !apex && target !== "ip";
  const cname: RecordOption = {
    type: "CNAME",
    ok: cnameOk,
    best: cnameOk && target === "domain",
    why: apex
      ? "DNS forbids a CNAME at the top of a zone, because it cannot share a name with the zone's own NS and SOA records."
      : target === "ip"
        ? "A CNAME must point at another name, never at an address."
        : target === "aws"
          ? "Works, but each lookup takes two steps and is billed. The alias does the same job better."
          : "A CNAME says: this name is another name, look that one up instead.",
  };

  const alias: RecordOption = {
    type: "Alias",
    ok: target === "aws",
    best: target === "aws",
    why:
      target === "aws"
        ? "A Route 53 extension that answers with the resource's current IP addresses. It works at the top of the zone, follows address changes, and its queries are free."
        : "Alias records only point at AWS resources such as load balancers, CloudFront and S3 websites.",
  };

  return [a, cname, alias];
}

/** After a record changes, resolvers keep the old answer until its TTL runs out. */
export function everyoneUpdated(
  ttlSeconds: number,
  elapsedSeconds: number,
): boolean {
  return elapsedSeconds >= ttlSeconds;
}

/** The certificate name that covers a host, if any. A wildcard spans exactly one label. */
export function certCovers(
  names: readonly string[],
  host: string,
): string | null {
  const wanted = host.toLowerCase();
  const parent = wanted.slice(wanted.indexOf(".") + 1);
  return (
    names.find((name) => {
      const n = name.toLowerCase();
      return n.startsWith("*.")
        ? wanted.includes(".") && n.slice(2) === parent
        : n === wanted;
    }) ?? null
  );
}
