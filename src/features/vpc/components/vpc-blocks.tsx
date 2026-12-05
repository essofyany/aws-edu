import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Region",
    tag: "A city",
    what: "A geographic area where AWS runs data centres, such as eu-west-1 (Ireland). Regions are independent of each other, and a VPC lives in exactly one.",
    like: "The city you choose to open your office in.",
  },
  {
    name: "Availability Zone",
    tag: "A building in that city",
    what: "One or more separate data centres inside a region, with their own power and cooling. A region has several, named like eu-west-1a.",
    like: "Separate buildings across town. If one loses power, the others keep working.",
  },
  {
    name: "VPC",
    tag: "Your private network",
    what: "A Virtual Private Cloud is your own isolated network inside a region. You pick its address range, and nothing gets in or out unless you open a way.",
    like: "A fenced campus with no gates until you build one.",
  },
  {
    name: "Subnet",
    tag: "A slice of the VPC",
    what: "A range of the VPC's addresses, placed in one Availability Zone. Servers are launched into subnets, never directly into the VPC.",
    like: "One floor of one building.",
  },
  {
    name: "Route table",
    tag: "The signposts",
    what: "A list of rules attached to a subnet: for this destination, send packets to that target. It decides where traffic leaving the subnet goes.",
    like: "The signs in the corridor: canteen left, exit right.",
  },
  {
    name: "Internet gateway",
    tag: "The front gate",
    what: "The door between the VPC and the internet, in both directions. One per VPC. It only helps resources that have a public IP address.",
    like: "The main gate, where visitors can come in and staff can go out.",
  },
  {
    name: "NAT gateway",
    tag: "The mailroom",
    what: "Lets servers in private subnets start connections to the internet, while blocking connections that start from outside.",
    like: "A mailroom that sends your letters under the company address. Replies come back, but strangers cannot write to you directly.",
  },
  {
    name: "Security group",
    tag: "A guard per server",
    what: "A firewall around each server's network interface. It lists what is allowed in and out, and it remembers connections, so replies pass automatically.",
    like: "A guard at each office door with a guest list.",
  },
  {
    name: "Network ACL",
    tag: "A guard per floor",
    what: "A firewall at the edge of a subnet. Rules are numbered, checked in order, can allow or deny, and replies are not remembered.",
    like: "A checkpoint at the entrance of the floor that checks everyone, both ways, every time.",
  },
];

export function VpcBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={2} />;
}
