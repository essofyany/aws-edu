import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "Redirect or rewrite a URL",
    use: "a CloudFront Function",
    why: "A few lines of JavaScript that run at every edge location in well under a millisecond: send /old to /new, turn /about into /about/index.html, normalise a header before it reaches the cache key.",
  },
  {
    label: "Add security headers to every response",
    use: "a response headers policy",
    why: "No code needed. A policy on the behavior adds headers such as Strict-Transport-Security and Content-Security-Policy to everything CloudFront returns.",
  },
  {
    label: "Check a login token by calling another service",
    use: "Lambda@Edge",
    why: "A CloudFront Function is tiny on purpose: no real network access, 2 MB of memory. Lambda@Edge is a full Node.js or Python function with network access, at the cost of more delay and a higher price.",
  },
  {
    label: "Put my API behind the same domain",
    use: "a second origin and a /api/* behavior",
    why: "Add the load balancer as an origin and route /api/* to it with caching off. One domain, one certificate, no cross-origin headaches, and the load balancer can stay in private subnets with a VPC origin.",
  },
  {
    label: "Block a country or a bad bot",
    use: "geographic restrictions or AWS WAF",
    why: "Both are settings on the distribution, enforced at the edge before a request reaches your origin. The flat-rate plans include WAF rules.",
  },
  {
    label: "Serve files only to paying users",
    use: "signed URLs or signed cookies",
    why: "Your API hands a logged-in user a link that CloudFront accepts until it expires. The file stays cached at the edge, and people without a valid link get a 403.",
  },
];

export function EdgePicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
