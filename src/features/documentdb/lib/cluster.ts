export type FailureEvent = "primary" | "primary-zone" | "replica-zone";

export interface FailureOutcome {
  /** What happens to writes: nothing, a short pause, minutes, or down until you act. */
  writes: "unaffected" | "brief" | "minutes" | "down";
  /** The cluster volume keeps six copies across three zones, whatever the instances do. */
  dataSafe: true;
  detail: string;
}

/** What a cluster with a primary and `replicas` replicas does when something fails. */
export function afterFailure(
  replicas: number,
  event: FailureEvent,
): FailureOutcome {
  const outcome = (
    writes: FailureOutcome["writes"],
    detail: string,
  ): FailureOutcome => ({
    writes,
    dataSafe: true,
    detail,
  });

  if (event === "replica-zone") {
    return outcome(
      "unaffected",
      replicas > 0
        ? "The primary is in another zone and carries on. Reads that went to the lost replica move to the instances that are left."
        : "There was no replica in that zone to lose. The primary carries on.",
    );
  }
  if (replicas > 0) {
    return outcome(
      "brief",
      "A replica in another zone is promoted to primary and the cluster endpoint follows it. Writes pause briefly while that happens, and no data is lost because the replica was reading the same volume.",
    );
  }
  return event === "primary"
    ? outcome(
        "minutes",
        "There is no replica to promote, so DocumentDB builds a new instance in the same zone and attaches it to the volume. The database is unavailable for minutes while it does.",
      )
    : outcome(
        "down",
        "The only instance was in the failed zone, and its replacement would be created in that same zone. The data is intact in the other two zones, but nothing can serve it until the zone returns or you add an instance elsewhere.",
      );
}

export type ReadPreference = "primary" | "secondaryPreferred" | "secondary";

/** Where the driver sends an operation, in replica set mode. */
export function routeOperation(
  operation: "read" | "write",
  preference: ReadPreference,
  replicas: number,
): "primary" | "replicas" | "nowhere" {
  if (operation === "write" || preference === "primary") return "primary";
  if (replicas > 0) return "replicas";
  return preference === "secondaryPreferred" ? "primary" : "nowhere";
}
