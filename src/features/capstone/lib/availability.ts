export interface Layout {
  /** Availability Zones the services are spread over. */
  zones: 1 | 2 | 3;
  /** DocumentDB replicas besides the primary. */
  dbReplicas: 0 | 1 | 2;
  nat: "single" | "per-zone";
}

export interface AfterLoss {
  /** Portal, dashboard and API. */
  sites: "up" | "down";
  database: "failover" | "down";
  /** Filings and emails leaving for the outside world. */
  filings: "flowing" | "paused";
  /** Document generation. */
  documents: "waiting";
}

/**
 * The worst case: the lost zone held the database primary, the only NAT
 * gateway if there was one, and doc-gen's single instance.
 */
export function afterAzLoss(layout: Layout): AfterLoss {
  const otherZones = layout.zones >= 2;
  return {
    sites: otherZones ? "up" : "down",
    database: otherZones && layout.dbReplicas >= 1 ? "failover" : "down",
    filings: otherZones && layout.nat === "per-zone" ? "flowing" : "paused",
    // Doc-gen is one instance on one disk. Its jobs wait in the queue until it is back.
    documents: "waiting",
  };
}
