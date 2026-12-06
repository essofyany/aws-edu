import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "A steady production app, like most",
    use: "an instance-based cluster with provisioned instances",
    why: "You pick an instance size, add a replica or two in other zones, and the bill is predictable. This is the normal choice and the closest to the replica set you run today.",
  },
  {
    label: "Traffic that swings a lot, or a dev environment",
    use: "serverless instances",
    why: "Capacity scales up and down by itself and you pay for what is used. It is the same instance-based cluster with a different instance type, so you can mix and switch. Available on engine 5.0, not yet on 8.0.",
  },
  {
    label: "More writes than one primary can take",
    use: "an elastic cluster",
    why: "The only DocumentDB type that shards, spreading writes over many nodes. It has its own limits and speaks the 5.0 protocol only. Most applications never need it.",
  },
  {
    label: "Users on several continents, or disaster recovery",
    use: "a global cluster",
    why: "One primary region plus read-only copies in other regions, kept in sync by the storage layer. Readers get a nearby copy and you get a standby region.",
  },
];

export function ClusterPicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
