export interface TrailEvent {
  time: string;
  who: string;
  action: string;
  resource: string;
  /** Management events change or describe resources. Data events touch the data inside them. */
  kind: "management" | "data";
}

/** What a CloudTrail search returns, given whether data events were being recorded. */
export function visibleEvents(
  events: readonly TrailEvent[],
  filter: { dataEvents: boolean; who?: string },
): TrailEvent[] {
  return events.filter(
    (e) =>
      (filter.dataEvents || e.kind === "management") &&
      (!filter.who || e.who === filter.who),
  );
}
