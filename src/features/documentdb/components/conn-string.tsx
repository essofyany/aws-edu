import { type PartsExample, PartsExplorer } from "@/components/parts-explorer";

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "A DocumentDB connection string",
    parts: [
      {
        text: "mongodb://",
        explain:
          "**Scheme.** The same as for MongoDB. Your driver does not know or care that DocumentDB is on the other end.",
      },
      {
        text: "app:••••••",
        explain:
          "**User and password.** A database user, as in MongoDB. Keep the password in Secrets Manager and build this string at start-up, never in code.",
      },
      {
        text: "acme-db.cluster-c1a2b3.eu-west-1.docdb.amazonaws.com",
        before: "@",
        explain:
          "**Cluster endpoint.** One DNS name for the whole cluster. It always resolves to the current primary, so a failover needs no change here. Note the word cluster in the name: the reader endpoint has cluster-ro instead.",
      },
      {
        text: "27017",
        before: ":",
        explain:
          "**Port.** MongoDB's usual port. This is the port the cluster's security group must allow from your app.",
      },
      {
        text: "tls=true&tlsCAFile=global-bundle.pem",
        before: "/?",
        explain:
          "**TLS.** Required by default. The CA file is Amazon's certificate bundle, which you download once and ship with the app so the driver can verify the server.",
      },
      {
        text: "replicaSet=rs0",
        before: "&",
        explain:
          "**Replica set mode.** Every cluster is a replica set named rs0. With this set, the driver discovers all instances, follows failovers, and can send reads to replicas.",
      },
      {
        text: "readPreference=secondaryPreferred",
        before: "&",
        explain:
          "**Read preference.** Send reads to replicas when there are any, otherwise to the primary. Leave it out and every read goes to the primary.",
      },
      {
        text: "retryWrites=false",
        before: "&",
        explain:
          "**Retryable writes off.** Needed on engines before 8.0.2, which reject the driver's default. On 8.0.2 and later you can remove it.",
      },
    ],
  },
];

export function ConnString() {
  return <PartsExplorer id="conn-string" examples={EXAMPLES} initialPart={2} />;
}
