export type Engine = "5.0" | "8.0";
export type Status = "works" | "change" | "no";
export type Area =
  | "connect"
  | "queries"
  | "indexes"
  | "aggregation"
  | "operations";

export interface Feature {
  id: string;
  area: Area;
  text: string;
  status: Status;
  /** Status on engine 8.0 (8.0.2 or later), when it differs. */
  statusOn8?: Status;
  how: string;
}

export const AREAS: Record<Area, string> = {
  connect: "Connecting",
  queries: "Reads and writes",
  indexes: "Indexes",
  aggregation: "Aggregation",
  operations: "Tools and admin",
};

export const FEATURES: readonly Feature[] = [
  {
    id: "driver",
    area: "connect",
    text: "Your MongoDB driver and ODM",
    status: "works",
    how: "DocumentDB speaks the MongoDB wire protocol, so the official drivers and libraries built on them connect as they are.",
  },
  {
    id: "tls",
    area: "connect",
    text: "Connecting without TLS",
    status: "change",
    how: "TLS is on by default. Add tls=true to the connection string and point the driver at the Amazon CA bundle, global-bundle.pem.",
  },
  {
    id: "retryable-writes",
    area: "connect",
    text: "Retryable writes, the driver default",
    status: "change",
    statusOn8: "works",
    how: "Engines before 8.0.2 reject them with the error Retryable writes are not supported. Add retryWrites=false to the connection string. From 8.0.2 the default works.",
  },
  {
    id: "laptop",
    area: "connect",
    text: "Connecting straight from your laptop",
    status: "change",
    how: "A cluster has no public address. It is reachable only from inside its VPC, so local tools need a VPN or an SSH tunnel through a machine in the VPC.",
  },
  {
    id: "crud",
    area: "queries",
    text: "find, insert, update, delete, bulk writes and query operators",
    status: "works",
    how: "Fully supported, including bulk operations and the usual query operators. Most application code never notices the change.",
  },
  {
    id: "transactions",
    area: "queries",
    text: "Multi-document transactions",
    status: "works",
    how: "Supported across documents and collections from engine 4.0. Locks time out after one minute, so keep transactions short.",
  },
  {
    id: "insert-order",
    area: "queries",
    text: "Results coming back in insertion order",
    status: "change",
    how: "No order is guaranteed without a sort. Queries that happened to return documents in the order they were inserted need an explicit sort().",
  },
  {
    id: "natural-reverse",
    area: "queries",
    text: "Sorting by $natural: -1",
    status: "no",
    how: "Only forward collection scans exist. Sort on _id or a timestamp field in descending order instead.",
  },
  {
    id: "elemmatch-all",
    area: "queries",
    text: "$elemMatch inside $all",
    status: "change",
    how: "Not supported in that form. Rewrite the query as an $and of separate $elemMatch clauses, which means the same.",
  },
  {
    id: "change-streams",
    area: "queries",
    text: "Change streams",
    status: "change",
    how: "Supported, but off until you enable them for a collection, a database or the cluster with one admin command. How long changes are kept is a cluster parameter.",
  },
  {
    id: "index-types",
    area: "indexes",
    text: "Single-field, compound, TTL, partial, sparse, geospatial and text indexes",
    status: "works",
    how: "All supported (text indexes from engine 5.0). Not every MongoDB index option is, so run the index tool against your existing indexes before migrating.",
  },
  {
    id: "sparse-query",
    area: "indexes",
    text: "Queries that should use a sparse index",
    status: "change",
    how: "The query must include $exists on the indexed field, or the sparse index is not used.",
  },
  {
    id: "index-builds",
    area: "indexes",
    text: "Building several indexes on one collection at once",
    status: "change",
    how: "One index build per collection at a time. A second createIndex on the same collection fails until the first finishes, so build them in sequence.",
  },
  {
    id: "explain",
    area: "indexes",
    text: "Query plans tuned with explain()",
    status: "change",
    how: "The engine underneath is different, so plans and explain output differ. Re-check your slow queries, and use hint() where you need a specific index.",
  },
  {
    id: "aggregation",
    area: "aggregation",
    text: "$match, $group, $sort, $project and $lookup on a matching field",
    status: "works",
    how: "The common stages are supported. $sort is only guaranteed to hold if it is the last stage of the pipeline.",
  },
  {
    id: "lookup-correlated",
    area: "aggregation",
    text: "$lookup with a correlated sub-pipeline",
    status: "no",
    statusOn8: "works",
    how: "Supported from engine 8.0.2. On earlier engines, restructure the lookup as an equality match or do the join in application code.",
  },
  {
    id: "mapreduce",
    area: "aggregation",
    text: "mapReduce",
    status: "change",
    how: "Replaced by the aggregation pipeline. Rewrite each mapReduce job as a pipeline, usually with $group.",
  },
  {
    id: "vector-search",
    area: "aggregation",
    text: "$vectorSearch as its own stage",
    status: "change",
    how: "Vector search exists, but as vectorSearch inside the $search stage.",
  },
  {
    id: "dump-restore",
    area: "operations",
    text: "mongodump and mongorestore",
    status: "works",
    how: "Both work against DocumentDB. Users and roles are not carried over, so create them again on the new cluster.",
  },
  {
    id: "admin-db",
    area: "operations",
    text: "The admin and local databases, and system collections",
    status: "no",
    how: "They do not exist. Scripts that read system.* collections or the oplog in local need another approach, such as change streams.",
  },
  {
    id: "sharding",
    area: "operations",
    text: "Sharding commands",
    status: "no",
    how: "A normal cluster is not sharded and does not need to be: storage grows by itself and reads scale with replicas. Sharding exists only in the separate elastic cluster type.",
  },
];

export function featureById(id: string): Feature {
  const feature = FEATURES.find((f) => f.id === id);
  if (!feature) throw new Error(`Unknown feature: ${id}`);
  return feature;
}

/** A feature's status on a given engine version. */
export function statusOn(feature: Feature, engine: Engine): Status {
  return engine === "8.0" && feature.statusOn8
    ? feature.statusOn8
    : feature.status;
}
