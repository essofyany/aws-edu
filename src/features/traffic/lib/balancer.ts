import type { Check } from "@/components/check-list";

export interface Rule {
  /** Lower numbers are evaluated first. */
  priority: number;
  host?: string;
  path?: string;
  action: string;
}

export interface HttpRequest {
  host: string;
  path: string;
}

function wildcard(
  pattern: string,
  value: string,
  ignoreCase: boolean,
): boolean {
  const source = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${source}$`, ignoreCase ? "i" : "").test(value);
}

/** The listener rule that handles a request, or null when it falls to the default action. */
export function matchRule(
  rules: readonly Rule[],
  request: HttpRequest,
): Rule | null {
  return (
    [...rules]
      .sort((a, b) => a.priority - b.priority)
      .find(
        (rule) =>
          (rule.host === undefined ||
            wildcard(rule.host, request.host, true)) &&
          (rule.path === undefined || wildcard(rule.path, request.path, false)),
      ) ?? null
  );
}

export type TargetState = "initial" | "healthy" | "unhealthy";

export interface HealthSettings {
  healthyThreshold: number;
  unhealthyThreshold: number;
}

/**
 * The state of one target after each health check. A new target is healthy
 * after its first success; after that, only runs of consecutive results
 * change its state.
 */
export function healthTimeline(
  results: readonly boolean[],
  settings: HealthSettings,
): TargetState[] {
  let state: TargetState = "initial";
  let passes = 0;
  let fails = 0;
  return results.map((passed) => {
    passes = passed ? passes + 1 : 0;
    fails = passed ? 0 : fails + 1;
    if (state === "initial" && passed) state = "healthy";
    else if (state !== "unhealthy" && fails >= settings.unhealthyThreshold)
      state = "unhealthy";
    else if (state === "unhealthy" && passes >= settings.healthyThreshold)
      state = "healthy";
    return state;
  });
}

export interface RequestSetup {
  dnsRecord: boolean;
  balancerOpen: boolean;
  certValid: boolean;
  ruleMatches: boolean;
  targetsRegistered: boolean;
  targetReachable: boolean;
  appResponds: boolean;
}

export const HEALTHY_PATH: RequestSetup = {
  dnsRecord: true,
  balancerOpen: true,
  certValid: true,
  ruleMatches: true,
  targetsRegistered: true,
  targetReachable: true,
  appResponds: true,
};

export type LinkId =
  | "dns"
  | "open"
  | "cert"
  | "rule"
  | "targets"
  | "reach"
  | "app";

interface Link {
  id: LinkId;
  flag: keyof RequestSetup;
  question: string;
  pass: string;
  fail: string;
  /** What the user ends up with when this link is broken. */
  status: string;
  sees: string;
}

// In the order a request meets them.
const LINKS: readonly Link[] = [
  {
    id: "dns",
    flag: "dnsRecord",
    question: "Does the name resolve?",
    pass: "Yes. Route 53 has an alias record for api.acme.example that points at the load balancer.",
    fail: "No. There is no record for this name, so the browser never learns where to go.",
    status: "No DNS",
    sees: "DNS_PROBE_FINISHED_NXDOMAIN: this site can't be reached",
  },
  {
    id: "open",
    flag: "balancerOpen",
    question: "Does the load balancer accept connections on port 443?",
    pass: "Yes. It has an HTTPS listener and its security group allows 443 from the internet.",
    fail: "No. Its security group does not allow port 443, so the connection attempt is silently dropped.",
    status: "Timeout",
    sees: "ERR_CONNECTION_TIMED_OUT, after a long wait",
  },
  {
    id: "cert",
    flag: "certValid",
    question: "Does the certificate on the listener cover this name?",
    pass: "Yes. The ACM certificate lists the name, and the browser shows the padlock.",
    fail: "No. The certificate was issued for a different name, so the browser refuses to continue.",
    status: "TLS error",
    sees: "NET::ERR_CERT_COMMON_NAME_INVALID: your connection is not private",
  },
  {
    id: "rule",
    flag: "ruleMatches",
    question: "Does a listener rule match the host and path?",
    pass: "Yes. A rule forwards this host to the api target group.",
    fail: "No. No rule matches, so the default action answers with a fixed 404.",
    status: "404",
    sees: "HTTP 404 Not Found, sent by the load balancer itself",
  },
  {
    id: "targets",
    flag: "targetsRegistered",
    question: "Does the target group have any targets?",
    pass: "Yes. The ECS service has registered its running tasks.",
    fail: "No. The target group is empty, usually because every task failed to start.",
    status: "503",
    sees: "HTTP 503 Service Temporarily Unavailable",
  },
  {
    id: "reach",
    flag: "targetReachable",
    question: "Can the load balancer reach the task?",
    pass: "Yes. The task's security group allows the app port from the load balancer.",
    fail: "No. The task's security group blocks the load balancer, which waits until it gives up.",
    status: "504",
    sees: "HTTP 504 Gateway Time-out",
  },
  {
    id: "app",
    flag: "appResponds",
    question: "Does the app send back a proper answer?",
    pass: "Yes. The task replies and the load balancer passes the response on.",
    fail: "No. The app closes the connection or crashes mid-request.",
    status: "502",
    sees: "HTTP 502 Bad Gateway",
  },
];

export interface RequestResult {
  ok: boolean;
  status: string;
  sees: string;
  checks: Check[];
}

/** Follows one HTTPS request from the name to the app and stops at the first broken link. */
export function traceRequest(setup: RequestSetup): RequestResult {
  const checks: Check[] = [];
  for (const link of LINKS) {
    const ok = setup[link.flag];
    checks.push({
      id: link.id,
      question: link.question,
      ok,
      detail: ok ? link.pass : link.fail,
    });
    if (!ok) return { ok: false, status: link.status, sees: link.sees, checks };
  }
  return {
    ok: true,
    status: "200 OK",
    sees: "The page loads, with a padlock in the address bar",
    checks,
  };
}

/** A path with exactly one broken link, or none. */
export function pathWithFault(fault: LinkId | "none"): RequestSetup {
  const link = LINKS.find((l) => l.id === fault);
  return link ? { ...HEALTHY_PATH, [link.flag]: false } : HEALTHY_PATH;
}
