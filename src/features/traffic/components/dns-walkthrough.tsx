import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Browser", note: "the user's device" },
  { name: "Resolver", note: "ISP or public DNS" },
  { name: "Root and .example", note: "the directories" },
  { name: "Route 53", note: "your hosted zone" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The browser needs an address",
    text: "Computers connect to IP addresses, not names. The browser asks its resolver, usually run by the internet provider, where api.acme.example lives.",
    wire: "question: api.acme.example, type A?",
  },
  {
    actor: 1,
    title: "The resolver checks its memory",
    text: "If it answered the same question recently and the answer's TTL has not run out, it replies at once and nothing below happens. This time its memory is empty.",
    wire: "cache: no entry for api.acme.example",
  },
  {
    actor: 2,
    title: "It asks who is in charge of the domain",
    text: "The root servers point to the servers for .example, and those point to the name servers listed for acme.example. Those four names are what you set at your registrar.",
    wire: "acme.example NS → ns-204.awsdns-25.com (and three more)",
  },
  {
    actor: 3,
    title: "Route 53 gives the answer",
    text: "Your hosted zone holds a record for the name. Because it is an alias to a load balancer, Route 53 answers with the load balancer's current addresses.",
    wire: "api.acme.example A 203.0.113.10, 203.0.113.74 · TTL 60",
  },
  {
    actor: 1,
    title: "The resolver remembers it",
    text: "It stores the answer for the length of the TTL and serves it to every user who asks in that time. This is why DNS changes are never instant.",
    wire: "cache: api.acme.example → 203.0.113.10, 203.0.113.74 for 60 s",
  },
  {
    actor: 0,
    title: "The browser connects",
    text: "DNS is finished. Everything after this, HTTPS, the load balancer and your tasks, happens on a connection to that address.",
    wire: "connect 203.0.113.10:443",
  },
];

export function DnsWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
