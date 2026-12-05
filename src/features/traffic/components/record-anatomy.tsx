import {
  type Part,
  type PartsExample,
  PartsExplorer,
} from "@/components/parts-explorer";

const GAP = "  ";
const name = (text: string, apex = false): Part => ({
  text,
  explain: apex
    ? "**Name.** The bare domain, also called the zone apex. Special rules apply here: it cannot be a CNAME."
    : "**Name.** The full name this record answers for.",
});
const ttl = (text: string): Part => ({
  text,
  before: GAP,
  explain: `**TTL.** Resolvers may reuse this answer for ${text} seconds before asking again.`,
});

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "A: a name to an IP address",
    parts: [
      name("legacy.acme.example"),
      ttl("300"),
      {
        text: "A",
        before: GAP,
        explain:
          "**Type A.** The value is an IPv4 address. AAAA is the same for IPv6.",
      },
      {
        text: "203.0.113.10",
        before: GAP,
        explain:
          "**Value.** The address of one server. Fine for something with a fixed address, such as an Elastic IP.",
      },
    ],
  },
  {
    label: "Alias: a name to a load balancer",
    parts: [
      name("acme.example", true),
      {
        text: "(none)",
        before: GAP,
        explain:
          "**TTL.** An alias has no TTL of its own. Route 53 uses the one of the resource it points at.",
      },
      {
        text: "A · Alias",
        before: GAP,
        explain:
          "**Type A, marked as alias.** To the outside world it is an ordinary A record. The alias part exists only inside Route 53.",
      },
      {
        text: "acme-alb-1234.eu-west-1.elb.amazonaws.com",
        before: GAP,
        explain:
          "**Alias target.** The load balancer's own DNS name. Its addresses change over time, and Route 53 keeps the answers current.",
      },
    ],
  },
  {
    label: "CNAME: a name to another name",
    parts: [
      name("docs.acme.example"),
      ttl("3600"),
      {
        text: "CNAME",
        before: GAP,
        explain:
          "**Type CNAME.** The value is another name. The resolver starts again with that name.",
      },
      {
        text: "acme.hosted-docs.example",
        before: GAP,
        explain:
          "**Value.** A name run by someone else, here a documentation host. You never need to know its IP addresses.",
      },
    ],
  },
  {
    label: "MX: where mail goes",
    parts: [
      name("acme.example", true),
      ttl("3600"),
      {
        text: "MX",
        before: GAP,
        explain:
          "**Type MX.** Tells other mail servers where to deliver mail for the domain.",
      },
      {
        text: "10 mail.acme.example",
        before: GAP,
        explain:
          "**Value.** A priority and a mail server. Lower numbers are tried first.",
      },
    ],
  },
  {
    label: "TXT: free text for proofs",
    parts: [
      name("acme.example", true),
      ttl("300"),
      {
        text: "TXT",
        before: GAP,
        explain:
          "**Type TXT.** Arbitrary text. Used to prove you own a domain and to publish mail rules.",
      },
      {
        text: '"v=spf1 include:amazonses.com ~all"',
        before: GAP,
        explain:
          "**Value.** Here, a rule saying which servers may send mail as this domain.",
      },
    ],
  },
];

export function RecordAnatomy() {
  return <PartsExplorer id="record" examples={EXAMPLES} initialPart={2} />;
}
