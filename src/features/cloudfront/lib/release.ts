export interface ReleaseSetup {
  /** Assets are named after their content, such as app.3f9a1c.js. */
  hashedAssets: boolean;
  /** Is the edge's copy of index.html still within its TTL? */
  htmlFresh: boolean;
  invalidate: "nothing" | "html" | "everything";
}

export interface ReleaseResult {
  html: "old" | "new";
  assets: "old" | "new";
  /** A new page with old scripts, or the reverse. */
  broken: boolean;
}

/** What a visitor gets just after a new version is uploaded to the origin. */
export function release(setup: ReleaseSetup): ReleaseResult {
  const html =
    setup.htmlFresh && setup.invalidate === "nothing" ? "old" : "new";
  // Hashed names are new cache keys, so each page loads exactly the files it names.
  // A fixed name such as app.js stays cached for its long TTL.
  const assets = setup.hashedAssets
    ? html
    : setup.invalidate === "everything"
      ? "new"
      : "old";
  return { html, assets, broken: html !== assets };
}

const EDGE_ROUND_TRIP = 10;
const SERVER_TIME = 40;

/**
 * Illustrative time to the first byte. A new HTTPS connection costs about
 * three round trips. The edge is always near; it keeps connections to the origin open.
 */
export function responseMs(input: {
  viewerToOriginMs: number;
  mode: "direct" | "edge-hit" | "edge-miss";
}): number {
  if (input.mode === "direct") return 3 * input.viewerToOriginMs + SERVER_TIME;
  const toEdge = 3 * EDGE_ROUND_TRIP;
  return input.mode === "edge-hit"
    ? toEdge
    : toEdge + input.viewerToOriginMs + SERVER_TIME;
}
