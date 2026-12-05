import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Instance",
    tag: "The server",
    what: "A virtual machine you rent by the second. It runs on a physical host in one Availability Zone, inside one of your subnets.",
    like: "A rented flat: you choose the size, move in, and hand it back when done.",
  },
  {
    name: "AMI",
    tag: "The template",
    what: "An Amazon Machine Image: a saved disk with an operating system and optionally your software. Every instance starts as a copy of one.",
    like: "A master copy of a furnished flat that every new one is cloned from.",
  },
  {
    name: "Instance type",
    tag: "The size",
    what: "The hardware recipe: how many virtual CPUs, how much memory, what network speed. Written as a code such as t3.micro.",
    like: "Studio, two-bedroom or penthouse.",
  },
  {
    name: "EBS volume",
    tag: "A plug-in disk",
    what: "A network disk that lives apart from the instance, in the same zone. It survives stops, can be detached, and can be backed up as a snapshot.",
    like: "An external hard drive on a very fast cable.",
  },
  {
    name: "Instance store",
    tag: "A built-in disk",
    what: "Disk space on the physical host itself. Very fast, included in the price of some types, and wiped when the instance stops or the host fails.",
    like: "The whiteboard in a meeting room: handy, and erased when you leave.",
  },
  {
    name: "Key pair",
    tag: "The door key",
    what: "A public key that AWS puts on the instance and a private key that only you hold. Used to log in over SSH.",
    like: "A lock AWS installs and the only key that fits it.",
  },
  {
    name: "Security group",
    tag: "The guard",
    what: "The firewall around the instance. It lists what may come in and go out. You met it in the VPC guide.",
    like: "A guard at the door with a guest list.",
  },
  {
    name: "Elastic IP",
    tag: "A fixed address",
    what: "A public IP address that belongs to your account. You attach it to an instance and can move it to another one.",
    like: "A phone number you keep when you change phones.",
  },
  {
    name: "User data",
    tag: "First-boot script",
    what: "A script you hand over at launch. It runs once, as root, the first time the instance boots: install packages, fetch code, start services.",
    like: "A note for the movers: unpack these boxes before I arrive.",
  },
  {
    name: "Auto Scaling group",
    tag: "The fleet manager",
    what: "Keeps a chosen number of identical instances running, replaces any that fail, and adds or removes them as load changes.",
    like: "A shift manager who calls in staff when the queue grows.",
  },
  {
    name: "Load balancer",
    tag: "The front desk",
    what: "One address for users that spreads incoming requests across healthy instances in several zones.",
    like: "A receptionist who sends each visitor to a free desk.",
  },
];

export function Ec2Blocks() {
  return <BlockPicker blocks={BLOCKS} />;
}
