import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Distribution",
    tag: "Your front door",
    what: "The CloudFront resource you create. It has a domain name such as d111abcdef8.cloudfront.net and holds every setting below.",
    like: "A chain of shops under one brand, all following the same handbook.",
  },
  {
    name: "Edge location",
    tag: "A shop near the customer",
    what: "One of hundreds of AWS sites in cities around the world. Visitors connect to the nearest one, and each keeps its own cache.",
    like: "The local branch, ten minutes away, with the popular items on the shelf.",
  },
  {
    name: "Origin",
    tag: "The warehouse",
    what: "Where the real content lives: an S3 bucket, a load balancer, any web server. The edge fetches from it when it has no fresh copy.",
    like: "The central warehouse the branches order from.",
  },
  {
    name: "Behavior",
    tag: "A rule per path",
    what: "A path pattern such as /api/* with instructions: which origin to use, whether to cache, which methods to allow.",
    like: "The handbook page for one aisle: frozen goods come from that supplier and are never kept overnight.",
  },
  {
    name: "Cache key",
    tag: "What counts as the same",
    what: "The parts of a request that identify a cached object: always the path, plus any query strings, headers or cookies you include.",
    like: "The label on the shelf. Two orders with the same label get the same box.",
  },
  {
    name: "TTL",
    tag: "The best-before time",
    what: "How long an edge may serve its copy before asking the origin again. Set by your origin's Cache-Control header, within limits you choose.",
    like: "The best-before date. Until then, no need to phone the warehouse.",
  },
  {
    name: "Cache policy",
    tag: "Key and TTL together",
    what: "A reusable setting that holds the cache key and the minimum, default and maximum TTL. Each behavior points at one.",
    like: "A shelf-stocking rule you can apply to many aisles.",
  },
  {
    name: "Origin access control",
    tag: "A private side door",
    what: "Lets CloudFront sign its requests to S3, so the bucket can stay private and still serve the distribution.",
    like: "The warehouse opens only for vans with the company badge.",
  },
  {
    name: "Invalidation",
    tag: "Clear the shelf now",
    what: "A request to drop cached copies of some paths at every edge before their TTL ends.",
    like: "A recall notice: bin what you have and reorder.",
  },
  {
    name: "Edge function",
    tag: "A bit of code at the door",
    what: "A small script that runs at the edge on each request or response: a redirect, a header, a rewrite.",
    like: "The greeter who points you to the right aisle before you reach the counter.",
  },
];

export function CfBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={4} />;
}
