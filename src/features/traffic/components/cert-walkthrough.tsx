import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "You", note: "in the console" },
  { name: "ACM", note: "issues certificates" },
  { name: "Route 53", note: "your hosted zone" },
  { name: "Load balancer", note: "HTTPS listener" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "You request a certificate",
    text: "You list the names it should cover, usually the bare domain and a wildcard for its subdomains. Public certificates from ACM cost nothing when used on AWS services such as load balancers.",
    wire: "request: acme.example, *.acme.example · validation: DNS",
  },
  {
    actor: 1,
    title: "ACM asks you to prove the domain is yours",
    text: "Anyone can type a domain name into a form. ACM hands you a random-looking record that only the real owner could publish.",
    wire: "_3f9a1c.acme.example CNAME _b72e4d.acm-validations.aws",
  },
  {
    actor: 2,
    title: "You add that record to your zone",
    text: "With the zone in Route 53 this is a single button in the ACM console. With DNS elsewhere, you paste it in by hand.",
    wire: "hosted zone acme.example: + 1 CNAME record",
  },
  {
    actor: 1,
    title: "ACM looks it up and issues the certificate",
    text: "ACM queries public DNS, finds its record, and is satisfied. This usually takes a few minutes.",
    wire: "status: Pending validation → Issued",
  },
  {
    actor: 3,
    title: "You attach it to the HTTPS listener",
    text: "The load balancer now presents the certificate to browsers and decrypts their traffic. You never see or handle the private key.",
    wire: "listener HTTPS:443 · certificate acme.example",
  },
  {
    actor: 1,
    title: "Renewal takes care of itself",
    text: "A public certificate lasts 198 days. ACM renews it about 45 days before it expires, as long as the validation record is still in your zone. So never delete that CNAME.",
    wire: "renewed · valid for another 198 days",
  },
];

export function CertWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
