import { describe, expect, it } from "vitest";
import { matchBehavior } from "./behavior";
import { cacheKey, effectiveTtl, replay, whoAnswers } from "./cache";
import { domainChecks, s3Access } from "./origin";
import { release, responseMs } from "./release";

describe("matchBehavior", () => {
  const behaviors = [
    { pattern: "/api/*", origin: "alb" },
    { pattern: "/assets/*", origin: "s3" },
    { pattern: "*.jpg", origin: "s3-images" },
    { pattern: "*", origin: "s3" },
  ];

  it("uses the first pattern that matches, in order", () => {
    expect(matchBehavior(behaviors, "/api/orders")?.origin).toBe("alb");
    expect(matchBehavior(behaviors, "/assets/app.js")?.origin).toBe("s3");
    expect(matchBehavior(behaviors, "/photos/cat.jpg")?.origin).toBe(
      "s3-images",
    );
  });

  it("lets an earlier pattern win over a later one that also matches", () => {
    expect(matchBehavior(behaviors, "/api/photo.jpg")?.origin).toBe("alb");
  });

  it("falls back to the default behavior", () => {
    expect(matchBehavior(behaviors, "/index.html")?.pattern).toBe("*");
  });

  it("is case-sensitive", () => {
    expect(matchBehavior(behaviors, "/API/orders")?.pattern).toBe("*");
  });
});

describe("cacheKey and replay", () => {
  const requests = [
    { path: "/products", query: "page=1", language: "fr", cookie: "a" },
    { path: "/products", query: "page=1", language: "en", cookie: "b" },
    { path: "/products", query: "page=2", language: "fr", cookie: "c" },
    {
      path: "/products",
      query: "page=1&utm=mail",
      language: "fr",
      cookie: "d",
    },
    { path: "/products", query: "page=1", language: "fr", cookie: "e" },
  ];
  const none = { query: "none", language: false, cookie: false } as const;

  it("uses only the path when nothing else is in the key", () => {
    expect(cacheKey(requests[0], none)).toBe(cacheKey(requests[3], none));
    expect(replay(requests, none)).toEqual({ entries: 1, hits: 4, misses: 1 });
  });

  it("splits the cache by every query string when all are included", () => {
    expect(replay(requests, { ...none, query: "all" })).toEqual({
      entries: 3,
      hits: 2,
      misses: 3,
    });
  });

  it("ignores tracking parameters when only chosen ones are included", () => {
    expect(replay(requests, { ...none, query: "page" })).toEqual({
      entries: 2,
      hits: 3,
      misses: 2,
    });
  });

  it("stops caching altogether when a per-user cookie is in the key", () => {
    expect(replay(requests, { ...none, cookie: true })).toEqual({
      entries: 5,
      hits: 0,
      misses: 5,
    });
  });

  it("multiplies entries when a header is added", () => {
    expect(
      replay(requests, { query: "page", language: true, cookie: false })
        .entries,
    ).toBe(3);
  });
});

describe("effectiveTtl", () => {
  const policy = { min: 0, def: 86_400, max: 31_536_000 };

  it("uses the default when the origin says nothing", () => {
    expect(effectiveTtl(policy, {})).toBe(86_400);
  });

  it("uses the origin's max-age within the policy's bounds", () => {
    expect(effectiveTtl(policy, { maxAge: 3600 })).toBe(3600);
    expect(effectiveTtl({ ...policy, max: 600 }, { maxAge: 3600 })).toBe(600);
    expect(effectiveTtl({ ...policy, min: 7200 }, { maxAge: 3600 })).toBe(7200);
  });

  it("respects no-store only when the minimum is zero", () => {
    expect(effectiveTtl(policy, { noStore: true })).toBe(0);
    expect(effectiveTtl({ ...policy, min: 60 }, { noStore: true })).toBe(60);
  });

  it("uses the larger of minimum and default when the origin is silent", () => {
    expect(
      effectiveTtl({ min: 100_000, def: 86_400, max: 31_536_000 }, {}),
    ).toBe(100_000);
  });
});

describe("whoAnswers", () => {
  const base = {
    viaCloudFront: true,
    bucketPrivate: true,
    cacheable: true,
    cachedHere: true,
    age: 100,
    ttl: 3600,
  };

  it("answers from the edge while the copy is fresh", () => {
    expect(whoAnswers(base)).toBe("edge");
  });

  it("goes to the origin when this edge has no copy, the copy expired, or caching is off", () => {
    expect(whoAnswers({ ...base, cachedHere: false })).toBe("origin");
    expect(whoAnswers({ ...base, age: 4000 })).toBe("origin");
    expect(whoAnswers({ ...base, cacheable: false })).toBe("origin");
  });

  it("blocks a request that goes around CloudFront to a private bucket", () => {
    expect(whoAnswers({ ...base, viaCloudFront: false })).toBe("blocked");
    expect(
      whoAnswers({ ...base, viaCloudFront: false, bucketPrivate: false }),
    ).toBe("origin");
  });
});

describe("s3Access", () => {
  const locked = {
    bucketPublic: false,
    oac: true,
    policyAllowsDistribution: true,
  };

  it("lets CloudFront in and keeps direct requests out when set up properly", () => {
    expect(s3Access("cloudfront", locked).allowed).toBe(true);
    expect(s3Access("direct", locked).allowed).toBe(false);
  });

  it("fails without origin access control or without the bucket policy", () => {
    expect(s3Access("cloudfront", { ...locked, oac: false })).toEqual({
      allowed: false,
      reason: "unsigned",
    });
    expect(
      s3Access("cloudfront", { ...locked, policyAllowsDistribution: false }),
    ).toEqual({
      allowed: false,
      reason: "policy",
    });
  });

  it("lets everyone in when the bucket is public", () => {
    expect(s3Access("direct", { ...locked, bucketPublic: true })).toEqual({
      allowed: true,
      reason: "public",
    });
  });
});

describe("domainChecks", () => {
  const good = {
    certRegion: "us-east-1",
    certCoversName: true,
    alternateName: true,
    dnsAlias: true,
  };

  it("passes every step when set up correctly", () => {
    expect(domainChecks(good).every((c) => c.ok)).toBe(true);
    expect(domainChecks(good)).toHaveLength(4);
  });

  it("stops at a certificate in the wrong Region", () => {
    const checks = domainChecks({ ...good, certRegion: "eu-west-1" });
    expect(checks).toHaveLength(1);
    expect(checks[0]).toMatchObject({ id: "region", ok: false });
  });

  it("stops at the first later failure", () => {
    expect(
      domainChecks({ ...good, alternateName: false }).at(-1),
    ).toMatchObject({ id: "alternate", ok: false });
    expect(domainChecks({ ...good, dnsAlias: false }).at(-1)).toMatchObject({
      id: "dns",
      ok: false,
    });
  });
});

describe("release", () => {
  it("serves the old page until its copy expires, with hashed assets staying consistent", () => {
    expect(
      release({ hashedAssets: true, htmlFresh: true, invalidate: "nothing" }),
    ).toEqual({
      html: "old",
      assets: "old",
      broken: false,
    });
  });

  it("switches everyone over once the page is invalidated or expired", () => {
    expect(
      release({ hashedAssets: true, htmlFresh: true, invalidate: "html" }),
    ).toEqual({
      html: "new",
      assets: "new",
      broken: false,
    });
    expect(
      release({ hashedAssets: true, htmlFresh: false, invalidate: "nothing" })
        .html,
    ).toBe("new");
  });

  it("breaks the site when fixed-name assets stay cached behind a new page", () => {
    expect(
      release({ hashedAssets: false, htmlFresh: false, invalidate: "nothing" }),
    ).toEqual({
      html: "new",
      assets: "old",
      broken: true,
    });
    expect(
      release({ hashedAssets: false, htmlFresh: true, invalidate: "html" })
        .broken,
    ).toBe(true);
  });

  it("is rescued by invalidating everything", () => {
    expect(
      release({
        hashedAssets: false,
        htmlFresh: true,
        invalidate: "everything",
      }),
    ).toEqual({
      html: "new",
      assets: "new",
      broken: false,
    });
  });
});

describe("responseMs", () => {
  it("is fastest from the edge cache, wherever the viewer is", () => {
    const far = { viewerToOriginMs: 280 };
    expect(responseMs({ ...far, mode: "edge-hit" })).toBeLessThan(
      responseMs({ ...far, mode: "edge-miss" }),
    );
    expect(responseMs({ ...far, mode: "edge-miss" })).toBeLessThan(
      responseMs({ ...far, mode: "direct" }),
    );
    expect(responseMs({ viewerToOriginMs: 280, mode: "edge-hit" })).toBe(
      responseMs({ viewerToOriginMs: 25, mode: "edge-hit" }),
    );
  });
});
