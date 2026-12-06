export type Level = "INFO" | "WARN" | "ERROR";
export type GroupField = "route" | "level" | "status";

export interface LogLine {
  time: string;
  level: Level;
  route: string;
  status: number;
  ms: number;
  message: string;
}

export interface LogQuery {
  level?: Level;
  contains?: string;
  groupBy?: GroupField;
}

export interface QueryResult {
  rows: LogLine[];
  /** Present when the query groups: [value, count], biggest count first. */
  groups?: [string, number][];
}

export function runQuery(
  lines: readonly LogLine[],
  query: LogQuery,
): QueryResult {
  const text = query.contains?.toLowerCase();
  const rows = lines.filter(
    (line) =>
      (!query.level || line.level === query.level) &&
      (!text || line.message.toLowerCase().includes(text)),
  );
  if (!query.groupBy) return { rows };

  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = String(row[query.groupBy]);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const groups = [...counts].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
  return { rows, groups };
}

/** The CloudWatch Logs Insights query that does the same thing. */
export function toInsightsQuery(query: LogQuery): string {
  const filters = [
    query.level && `filter level = "${query.level}"`,
    query.contains && `filter message like /${query.contains}/`,
  ].filter((f): f is string => Boolean(f));

  const steps = query.groupBy
    ? [...filters, `stats count(*) by ${query.groupBy}`]
    : [
        "fields @timestamp, level, route, message",
        ...filters,
        "sort @timestamp desc",
      ];
  return steps.join("\n| ");
}
