import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "You", note: "console, CLI or code" },
  { name: "EC2", note: "the service" },
  { name: "Disk and network", note: "EBS and your VPC" },
  { name: "Your instance", note: "the new server" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "You describe the server",
    text: "You choose an AMI (what is on the disk), an instance type (how big), a subnet (where), a security group (who may connect), a key pair and an IAM role.",
    wire: "RunInstances: ami-0abc12, t3.micro, subnet public-a, sg-web",
  },
  {
    actor: 1,
    title: "EC2 finds a host",
    text: "Your subnet fixes the Availability Zone. EC2 picks a physical machine there with room for your instance type.",
    wire: "state: pending",
  },
  {
    actor: 2,
    title: "A root disk is cloned from the AMI",
    text: "A new EBS volume is created in the same zone from the AMI's snapshot. This is the instance's boot disk.",
    wire: "vol-0f1e · 8 GiB · gp3 · eu-west-1a",
  },
  {
    actor: 2,
    title: "A network interface is plugged in",
    text: "The instance gets a private address from the subnet, its security group, and a public address if the subnet hands those out.",
    wire: "eni-07aa · 10.0.1.10 · sg-web",
  },
  {
    actor: 3,
    title: "It boots, and user data runs once",
    text: "The operating system starts. If you supplied a user data script, it runs now as root, on this first boot only.",
    wire: "#!/bin/bash   dnf install -y nginx && systemctl enable --now nginx",
  },
  {
    actor: 3,
    title: "Status checks pass",
    text: "AWS checks the host and the instance. The state becomes running, and from this moment you pay for every second.",
    wire: "state: running · 2/2 checks passed",
  },
];

export function LaunchWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
