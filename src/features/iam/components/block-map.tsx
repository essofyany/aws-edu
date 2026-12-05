import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Account",
    tag: "The building",
    what: "Your AWS account is the container for everything: resources, bills and identities. It has a 12-digit ID such as 123456789012.",
    like: "Think of an office building. IAM is its security desk.",
  },
  {
    name: "User",
    tag: "A named person",
    what: "A long-term identity for one person or one program, with its own credentials. Starts with no permissions at all.",
    like: "An employee with a personal badge.",
  },
  {
    name: "Group",
    tag: "A box of users",
    what: "A collection of users that share the same policies. It exists only to make permissions easier to manage.",
    like: 'A department: "everyone in Engineering gets the lab key".',
  },
  {
    name: "Role",
    tag: "A badge you borrow",
    what: "An identity with permissions but no permanent credentials. People, apps or AWS services assume it and get short-lived keys.",
    like: "A visitor badge that stops working after an hour.",
  },
  {
    name: "Policy",
    tag: "The rulebook",
    what: "A JSON document listing what is allowed or denied. It only has an effect once attached to a user, group, role or resource.",
    like: "The list at the security desk: who may open which door.",
  },
  {
    name: "Credential",
    tag: "Proof of identity",
    what: "A password, an access key or temporary keys. It proves a request really comes from the identity it claims.",
    like: "The badge chip itself. Lose it, and someone else walks in as you.",
  },
];

export function BlockMap() {
  return <BlockPicker blocks={BLOCKS} initial={1} />;
}
