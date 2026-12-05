import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Domain name",
    tag: "The address people type",
    what: "A name such as acme.example that you rent from a registrar, year by year. Route 53 can be the registrar, or you can keep the domain elsewhere and only host its DNS in AWS.",
    like: "The name on your shop sign.",
  },
  {
    name: "Hosted zone",
    tag: "The record book",
    what: "The container in Route 53 for every DNS record of one domain. A public zone answers the whole internet. A private zone answers only inside your VPCs.",
    like: "The directory page for your company in the phone book.",
  },
  {
    name: "Record",
    tag: "One line in the book",
    what: "A single answer: this name, of this type, has this value. A records hold IP addresses, CNAMEs hold other names, MX records hold mail servers.",
    like: "One entry: reception, extension 100.",
  },
  {
    name: "Alias",
    tag: "A record that follows AWS",
    what: "A Route 53 record that points at an AWS resource, such as a load balancer, and always answers with its current addresses.",
    like: "A speed-dial button that the phone company keeps up to date for you.",
  },
  {
    name: "TTL",
    tag: "How long answers are remembered",
    what: "Time to live: the number of seconds a resolver may reuse an answer before asking again. It sets how fast a change reaches everyone.",
    like: "The use-by date on the answer.",
  },
  {
    name: "Certificate",
    tag: "Proof of identity",
    what: "A file, issued by ACM (AWS Certificate Manager), that proves a server really speaks for a name and lets the browser encrypt the connection.",
    like: "The official seal on a letter.",
  },
  {
    name: "Load balancer",
    tag: "The front door",
    what: "One stable entry point that spreads requests over many targets in several zones, and stops sending to any that fail.",
    like: "A reception desk that sends each visitor to a free counter.",
  },
  {
    name: "Listener",
    tag: "An open port",
    what: "A port and protocol the load balancer accepts, such as HTTPS on 443. The certificate is attached here.",
    like: "The doorway the receptionist is watching.",
  },
  {
    name: "Rule",
    tag: "The sorting question",
    what: "A condition on the request, such as its host or path, with an action: forward to a target group, redirect, or answer directly.",
    like: "Orders to the left counter, everything else to the right.",
  },
  {
    name: "Target group",
    tag: "The list of counters",
    what: "A set of targets, such as ECS task IP addresses, that receive the requests of one kind, with a health check that keeps the list honest.",
    like: "The counters that are open right now.",
  },
];

export function TrafficBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={6} />;
}
