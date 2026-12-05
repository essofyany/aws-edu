import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "App server", note: "private · 10.0.11.10" },
  { name: "NAT gateway", note: "public · 203.0.113.50" },
  { name: "Internet gateway", note: "edge of the VPC" },
  { name: "Internet", note: "updates.example.com" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The app server needs an update",
    text: "It sits in a private subnet and has only a private address. It wants to download a package from a site on the internet.",
    wire: "from 10.0.11.10 → to 198.51.100.20",
  },
  {
    actor: 0,
    title: "The route table picks the way",
    text: "The destination is outside 10.0.0.0/16, so the local route does not match. The default route 0.0.0.0/0 in this private subnet points at the NAT gateway.",
    wire: "route used: 0.0.0.0/0 → nat-0c2d",
  },
  {
    actor: 1,
    title: "NAT swaps the return address",
    text: "The NAT gateway lives in a public subnet and owns a fixed public address (an Elastic IP). It replaces the private source address with its own and remembers the swap.",
    wire: "from 203.0.113.50 → to 198.51.100.20",
  },
  {
    actor: 2,
    title: "Out through the internet gateway",
    text: "The NAT gateway's own subnet has a default route to the internet gateway, which hands the packet to the internet.",
    wire: "route used: 0.0.0.0/0 → igw-0a1b",
  },
  {
    actor: 3,
    title: "The site answers the NAT address",
    text: "The website never learns the private address. It only sees 203.0.113.50 and replies there.",
    wire: "from 198.51.100.20 → to 203.0.113.50",
  },
  {
    actor: 0,
    title: "NAT hands the reply back",
    text: "The NAT gateway looks up the swap it remembered and forwards the reply to the app server. The update arrives.",
    wire: "from 198.51.100.20 → to 10.0.11.10",
  },
  {
    actor: 1,
    title: "A stranger knocks, and nothing happens",
    text: "Someone on the internet tries to start a connection to 203.0.113.50. The NAT gateway has no remembered swap for it, so the packet is dropped. Out works, in does not.",
    wire: "from 192.0.2.66 → to 203.0.113.50 · dropped",
  },
];

export function NatWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
