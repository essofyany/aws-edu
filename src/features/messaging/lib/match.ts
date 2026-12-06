type Comparison = "<" | "<=" | "=" | ">" | ">=";
export type Matcher =
  | string
  | number
  | boolean
  | { prefix: string }
  | { numeric: [Comparison, number] };

/** A leaf is a list of acceptable values; an object goes one level deeper. */
export interface Pattern {
  [key: string]: readonly Matcher[] | Pattern;
}

function compare(value: number, [op, limit]: [Comparison, number]): boolean {
  switch (op) {
    case "<":
      return value < limit;
    case "<=":
      return value <= limit;
    case "=":
      return value === limit;
    case ">":
      return value > limit;
    case ">=":
      return value >= limit;
  }
}

function matchesOne(matcher: Matcher, value: unknown): boolean {
  if (typeof matcher !== "object") return matcher === value;
  if ("prefix" in matcher)
    return typeof value === "string" && value.startsWith(matcher.prefix);
  return typeof value === "number" && compare(value, matcher.numeric);
}

/**
 * The matching used by SNS filter policies and EventBridge event patterns:
 * every key in the pattern must be satisfied (AND), by any one of its
 * listed values (OR). Fields the pattern does not mention are ignored.
 */
export function matchesPattern(pattern: Pattern, data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const record = data as Record<string, unknown>;
  return Object.entries(pattern).every(([key, expected]) =>
    Array.isArray(expected)
      ? (expected as readonly Matcher[]).some((matcher) =>
          matchesOne(matcher, record[key]),
        )
      : matchesPattern(expected as Pattern, record[key]),
  );
}
