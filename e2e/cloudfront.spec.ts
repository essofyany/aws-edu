import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/cloudfront");
});

test("hero: a cached file is answered at the edge, a first request and the API go to the origin", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Edge");
  await page.locator("#hero-scenario").selectOption("far");
  await expect(stamp).toHaveText("Origin");
  await page.locator("#hero-scenario").selectOption("stale");
  await expect(stamp).toHaveText("Edge");
  await page.locator("#hero-scenario").selectOption("direct");
  await expect(stamp).toHaveText("Blocked");
});

test("edge: a cached answer takes the same time everywhere", async ({
  page,
}) => {
  await expect(page.getByTestId("latency-edge-hit")).toHaveText("30 ms");
  await expect(page.getByTestId("latency-direct")).toHaveText("220 ms");
  await page.locator("#latency-city").selectOption("5");
  await expect(page.getByTestId("latency-edge-hit")).toHaveText("30 ms");
  await expect(page.getByTestId("latency-direct")).toHaveText("880 ms");
});

test("behaviors: the first matching pattern wins, and matching is case-sensitive", async ({
  page,
}) => {
  const match = page.getByTestId("behavior-match");
  await expect(match).toHaveText("/assets/*");
  await page.locator("#behavior-path").fill("/api/avatar.jpg");
  await expect(match).toHaveText("/api/*");
  await page.locator("#behavior-path").fill("/photos/cat.jpg");
  await expect(match).toHaveText("*.jpg");
  await page.locator("#behavior-path").fill("/API/orders");
  await expect(match).toHaveText("*");
});

test("cache key: the right key serves most requests, a cookie in the key serves none", async ({
  page,
}) => {
  const hits = page.getByTestId("key-hits");
  await expect(hits).toHaveText("2 of 5");
  await page.locator("#key-query-page").check();
  await expect(hits).toHaveText("3 of 5");
  await page.locator("#key-query-none").check();
  await expect(hits).toHaveText("4 of 5");
  await expect(page.getByTestId("key-wrong")).toBeVisible();
  await page.locator("#key-query-page").check();
  await page.locator("#key-cookie").check();
  await expect(hits).toHaveText("0 of 5");
});

test("ttl: the origin proposes and the policy sets the limits", async ({
  page,
}) => {
  const result = page.getByTestId("ttl-result");
  await expect(result).toHaveText("1 day");
  await page.locator("#ttl-header").selectOption("hour");
  await expect(result).toHaveText("1 hour");
  await page.locator("#ttl-policy").selectOption("capped");
  await expect(result).toHaveText("10 minutes");
  await page.locator("#ttl-header").selectOption("nostore");
  await expect(result).toHaveText("not cached");
  await page.locator("#ttl-policy").selectOption("forced");
  await expect(result).toHaveText("1 hour");
});

test("release: fixed names break the site, hashed names do not", async ({
  page,
}) => {
  const result = page.getByTestId("release-result");
  await expect(result).toHaveText("The site is broken.");
  await page.locator("#release-invalidate").selectOption("everything");
  await expect(result).toHaveText("Visitors get the new version.");
  await page.locator("#release-invalidate").selectOption("nothing");
  await page.locator("#release-names-hashed").check();
  await expect(result).toHaveText("Visitors get the new version.");
  await page.locator("#release-fresh").check();
  await expect(result).toHaveText("Visitors still get the old version.");
  await page.locator("#release-invalidate").selectOption("html");
  await expect(result).toHaveText("Visitors get the new version.");
});

test("origin: a private bucket needs origin access control and a bucket policy", async ({
  page,
}) => {
  const bench = page.locator("#origin");
  const verdict = page.getByTestId("oa-verdict");
  await expect(verdict).toContainText("visitors can go around CloudFront");
  await bench.locator('[data-setting="bucketPublic"]').uncheck();
  await expect(verdict).toContainText("The site is down");
  await expect(page.getByTestId("oa-cloudfront")).toHaveText("403 Forbidden");
  await bench.locator('[data-setting="oac"]').check();
  await expect(page.getByTestId("oa-cloudfront")).toHaveText("403 Forbidden");
  await bench.locator('[data-setting="policyAllowsDistribution"]').check();
  await expect(page.getByTestId("oa-cloudfront")).toHaveText("200 OK");
  await expect(page.getByTestId("oa-direct")).toHaveText("403 Forbidden");
  await expect(verdict).toContainText("Locked down");
});

test("domain: the certificate must be in us-east-1", async ({ page }) => {
  const verdict = page.getByTestId("domain-verdict");
  await expect(verdict).toHaveText(
    "https://www.acme.example does not work yet.",
  );
  await page.locator("#domain-region").selectOption("us-east-1");
  await expect(verdict).toHaveText("https://www.acme.example works.");
  await page
    .locator("#domain")
    .locator('[data-setting="alternateName"]')
    .uncheck();
  await expect(verdict).toHaveText(
    "https://www.acme.example does not work yet.",
  );
});
