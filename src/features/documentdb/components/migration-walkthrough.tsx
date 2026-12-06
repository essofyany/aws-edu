import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Your app", note: "ECS tasks" },
  { name: "MongoDB", note: "the source" },
  { name: "AWS DMS", note: "the copier" },
  { name: "DocumentDB", note: "the target" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The app keeps running on MongoDB",
    text: "Nothing changes for users yet. First run the compatibility tool against your code or logs, and fix whatever it reports while there is no pressure.",
    wire: "app → MongoDB (reads and writes as usual)",
  },
  {
    actor: 3,
    title: "Create the indexes first",
    text: "DMS copies documents, not indexes. The index tool exports the index definitions from MongoDB, flags any DocumentDB cannot build, and creates the rest on the empty cluster.",
    wire: "documentdb_index_tool.py --dump-indexes … then --restore-indexes --skip-incompatible",
  },
  {
    actor: 2,
    title: "DMS copies what is there",
    text: "The full load reads every collection from the source and writes it to DocumentDB. On large data this takes hours, and the app keeps writing to MongoDB meanwhile.",
    wire: "full load: orders 100% · users 100% · events 62%",
  },
  {
    actor: 2,
    title: "DMS follows the changes",
    text: "From the moment the full load began, DMS has been reading MongoDB's oplog. It now applies those changes to DocumentDB and stays a few seconds behind the source.",
    wire: "ongoing replication · lag 3 s",
  },
  {
    actor: 3,
    title: "Check that both sides agree",
    text: "Compare document counts per collection, compare a sample of documents, and compare the indexes. Run your app's tests against DocumentDB too.",
    wire: "orders: 4,182,330 = 4,182,330 ✓ · sample of 100 documents ✓",
  },
  {
    actor: 0,
    title: "Switch over",
    text: "Stop writes for a moment, wait for the lag to reach zero, change the app's connection string to the DocumentDB cluster endpoint, and start it again. Keep MongoDB untouched for a while in case you need to go back.",
    wire: "app → DocumentDB · tls=true&replicaSet=rs0",
  },
];

export function MigrationWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
