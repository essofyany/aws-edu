import { Checkup, type Finding } from "@/components/checkup";

const FINDINGS: readonly Finding[] = [
  {
    issue: "The S3 bucket behind the site is public",
    fix: "Make it private and use origin access control",
    why: "A public bucket lets anyone bypass the cache, your HTTPS settings and your firewall. With origin access control only your distribution can read it.",
  },
  {
    issue: "index.html is cached for a year",
    fix: "Short TTL for pages, long TTL for hashed files",
    why: "The page is the one file whose name never changes, so it must be allowed to change quickly. Files with a hash in their name can be cached for ever.",
  },
  {
    issue: "Every release overwrites app.js",
    fix: "Put a content hash in asset names",
    why: "A fixed name forces a choice between stale files and clearing the cache on every release. A new name per build is simply a new object.",
  },
  {
    issue: "The session cookie is part of the cache key for images",
    fix: "Keep cookies out of the key for static files",
    why: "Every visitor has a different cookie, so every visitor gets a private copy and the hit ratio falls to zero.",
  },
  {
    issue: "/api/* is cached, and users see each other's orders",
    fix: "Turn caching off for the API behavior",
    why: "The response depends on who is logged in, and that is not in the cache key. The first user's answer is served to everyone. Personal responses must not be cached at a shared edge.",
  },
  {
    issue: "The certificate for the site was requested in eu-west-1",
    fix: "Request it in us-east-1",
    why: "CloudFront only uses certificates from N. Virginia, wherever your origin is.",
  },
];

export function CfCheckup() {
  return <Checkup findings={FINDINGS} />;
}
