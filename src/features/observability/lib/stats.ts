export type Stat = "avg" | "p50" | "p90" | "p99" | "max";

/** One number that summarises a period of datapoints. Percentiles use nearest rank. */
export function statistic(values: readonly number[], stat: Stat): number {
  if (values.length === 0) return 0;
  if (stat === "avg")
    return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const sorted = [...values].sort((a, b) => a - b);
  if (stat === "max") return sorted[sorted.length - 1];
  const percent = Number(stat.slice(1));
  return sorted[Math.ceil((percent / 100) * sorted.length) - 1];
}
