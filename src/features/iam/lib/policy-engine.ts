export type Effect = "Allow" | "Deny";

export interface Statement {
  effect: Effect;
  actions: readonly string[];
  resources: readonly string[];
}

export interface Policy {
  name: string;
  statements: readonly Statement[];
}

export interface PolicyRequest {
  action: string;
  resource: string;
}

export type DecisionKind =
  | "allow"
  | "explicit-deny"
  | "implicit-deny"
  | "boundary-deny";

export interface Decision {
  allowed: boolean;
  kind: DecisionKind;
  /** Policy whose statement settled the outcome (the Allow, for a boundary deny). */
  decidedBy: string | null;
}

export function globMatch(
  pattern: string,
  value: string,
  options: { ignoreCase?: boolean } = {},
): boolean {
  const source = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${source}$`, options.ignoreCase ? "i" : "").test(value);
}

function statementMatches(
  statement: Statement,
  request: PolicyRequest,
): boolean {
  return (
    // IAM action names are case-insensitive; ARNs are not.
    statement.actions.some((a) =>
      globMatch(a, request.action, { ignoreCase: true }),
    ) && statement.resources.some((r) => globMatch(r, request.resource))
  );
}

function firstMatch(
  policies: readonly Policy[],
  request: PolicyRequest,
  effect: Effect,
): Policy | undefined {
  return policies.find((p) =>
    p.statements.some(
      (s) => s.effect === effect && statementMatches(s, request),
    ),
  );
}

/**
 * Simplified single-account IAM evaluation:
 * explicit Deny > (identity Allow AND boundary Allow) > implicit deny.
 */
export function evaluate(
  policies: readonly Policy[],
  request: PolicyRequest,
  boundary?: Policy,
): Decision {
  const denying = firstMatch(policies, request, "Deny");
  if (denying)
    return { allowed: false, kind: "explicit-deny", decidedBy: denying.name };

  const allowing = firstMatch(policies, request, "Allow");
  if (!allowing)
    return { allowed: false, kind: "implicit-deny", decidedBy: null };

  if (boundary && !firstMatch([boundary], request, "Allow")) {
    return { allowed: false, kind: "boundary-deny", decidedBy: allowing.name };
  }
  return { allowed: true, kind: "allow", decidedBy: allowing.name };
}
