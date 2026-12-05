import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Bucket",
    tag: "The container",
    what: "A named container for objects, created in one region. Settings such as versioning, access rules and lifecycle rules belong to the bucket.",
    like: "A storage unit you rent, with your name on the door.",
  },
  {
    name: "Object",
    tag: "A file plus its label",
    what: "The data itself, from zero bytes up to 50 TB, together with metadata such as its type and size. You replace an object as a whole. You cannot edit part of it.",
    like: "A sealed box. To change what is inside, you swap the whole box.",
  },
  {
    name: "Key",
    tag: "The object's name",
    what: "The full name of an object inside its bucket, such as 2026/q1/report.pdf. Bucket plus key identifies exactly one object.",
    like: "The label on the box.",
  },
  {
    name: "Prefix",
    tag: "A pretend folder",
    what: "The beginning of a key, such as 2026/q1/. S3 has no real folders. Tools group keys by prefix so that it looks as if it does.",
    like: "Sorting boxes by the first words on their labels.",
  },
  {
    name: "Storage class",
    tag: "The shelf",
    what: "How an object is stored and priced. Classes range from always at hand to deep archive, and each object has its own.",
    like: "Front shelf, back room or an off-site warehouse.",
  },
  {
    name: "Versioning",
    tag: "The undo history",
    what: "A bucket setting that keeps every version of every object. Overwrites and deletes stop being permanent.",
    like: "Keeping every earlier box instead of throwing it out.",
  },
  {
    name: "Lifecycle rule",
    tag: "The caretaker",
    what: "An instruction that moves objects to cheaper classes as they age, or deletes them, without anyone lifting a finger.",
    like: "A standing order: move anything older than a month to the back room.",
  },
  {
    name: "Bucket policy",
    tag: "The door rules",
    what: "A resource-based policy, written like the IAM policies you know, attached to the bucket. It says who may do what with its objects.",
    like: "The access list pinned to the storage unit's door.",
  },
  {
    name: "Block Public Access",
    tag: "The master lock",
    what: "A switch, on by default, that overrides any policy that would open the bucket to the whole internet.",
    like: "A padlock the building owner adds, whatever your own list says.",
  },
  {
    name: "Presigned link",
    tag: "A timed pass",
    what: "A URL signed with someone's credentials that grants access to one object for a limited time, to anyone who holds it.",
    like: "A visitor pass that works for one box and expires in five minutes.",
  },
];

export function S3Blocks() {
  return <BlockPicker blocks={BLOCKS} />;
}
