export type AlarmState = "OK" | "ALARM" | "INSUFFICIENT_DATA";
export type MissingData = "missing" | "notBreaching" | "breaching" | "ignore";

export interface AlarmSettings {
  /** M: how many datapoints must breach… */
  datapoints: number;
  /** …out of the last N periods. */
  periods: number;
  missing: MissingData;
}

/**
 * The state of an alarm after each period. A datapoint is true when it
 * breaches the threshold, false when it does not, and null when no data
 * arrived. Simplified from the real evaluation, which looks slightly
 * further back when data is missing.
 */
export function alarmTimeline(
  points: readonly (boolean | null)[],
  settings: AlarmSettings,
): AlarmState[] {
  const states: AlarmState[] = [];
  points.forEach((point, i) => {
    const previous = states[i - 1] ?? "INSUFFICIENT_DATA";
    if (point === null && settings.missing === "ignore") {
      states.push(previous);
      return;
    }
    const window = points.slice(Math.max(0, i - settings.periods + 1), i + 1);
    const present = window.filter((p) => p !== null);
    if (settings.missing === "missing" && present.length === 0) {
      states.push("INSUFFICIENT_DATA");
      return;
    }
    const breaches = window.filter(
      (p) => p === true || (p === null && settings.missing === "breaching"),
    ).length;
    states.push(breaches >= settings.datapoints ? "ALARM" : "OK");
  });
  return states;
}
