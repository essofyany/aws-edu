import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Cluster",
    tag: "The database as a whole",
    what: "One cluster volume holding the data, plus one to sixteen instances that read and write it. What you used to call a replica set, built differently.",
    like: "A library: one collection of books, several reading desks.",
  },
  {
    name: "Cluster volume",
    tag: "Where the data lives",
    what: "Storage shared by every instance in the cluster. It keeps six copies of your data across three Availability Zones, repairs itself, and grows as you add data.",
    like: "The book stacks, with duplicate copies kept in three separate buildings.",
  },
  {
    name: "Primary instance",
    tag: "The one writer",
    what: "The single instance that accepts writes. It also serves reads. Its size (CPU and memory) is what you choose and pay for by the hour.",
    like: "The one desk where new books are catalogued.",
  },
  {
    name: "Replica instance",
    tag: "Extra readers",
    what: "Up to fifteen more instances that serve reads from the same volume and stand ready to become primary. They hold no data of their own.",
    like: "More reading desks in front of the same stacks.",
  },
  {
    name: "Cluster endpoint",
    tag: "Address of the writer",
    what: "A DNS name that always points at whichever instance is primary right now. After a failover it moves by itself.",
    like: "The sign that says: cataloguing desk this way.",
  },
  {
    name: "Reader endpoint",
    tag: "Address of the readers",
    what: "A DNS name that spreads connections across the replicas.",
    like: "The sign for the reading room, whichever desk is free.",
  },
  {
    name: "Subnet group",
    tag: "Where instances may live",
    what: "The list of subnets, in at least two zones, that the cluster's instances are placed in. Always private ones: a cluster has no public address.",
    like: "The floors of the building set aside for the library.",
  },
  {
    name: "Parameter group",
    tag: "Cluster-wide settings",
    what: "Settings such as whether TLS is required, audit logging, the slow-query profiler, and how long change streams are kept.",
    like: "The library's house rules.",
  },
  {
    name: "Snapshot",
    tag: "A saved copy",
    what: "A backup of the whole volume. Automatic ones allow restoring to any moment in the retention period. Manual ones are kept until you delete them.",
    like: "A photograph of every shelf, taken on a known day.",
  },
  {
    name: "Engine version",
    tag: "Which MongoDB it imitates",
    what: "DocumentDB is its own engine that speaks MongoDB's protocol. The version, such as 5.0 or 8.0, says which MongoDB API it is compatible with.",
    like: "A translator's certificate: fluent in this edition of the language.",
  },
];

export function DocdbBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={1} />;
}
