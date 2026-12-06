import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/capstone");
});

test("hero: with queues a court outage delays the filing, with direct calls it is lost", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Delayed");
  await page.locator("#hero-failure").selectOption("court-rejects");
  await expect(stamp).toHaveText("Set aside");
  await page.locator("#hero-failure").selectOption("email-down");
  await expect(stamp).toHaveText("Unaffected");
  await page.locator("#hero-failure").selectOption("court-down");
  await page.locator("#hero-simple").check();
  await expect(stamp).toHaveText("Lost");
});

test("map: selecting a part shows its details and highlights what it talks to", async ({
  page,
}) => {
  const bench = page.locator("#map");
  await expect(page.getByTestId("map-name")).toHaveText("API");
  await bench.locator('[data-part="documentdb"]').click();
  await expect(page.getByTestId("map-name")).toHaveText("Case database");
  await expect(bench.locator('[data-part="api"]')).toHaveAttribute(
    "data-linked",
    "true",
  );
  await expect(bench.locator('[data-part="portal"]')).toHaveAttribute(
    "data-linked",
    "false",
  );
  await bench.locator('[data-part="docgen"]').click();
  await expect(
    bench.getByText("one EC2 instance with an EBS volume"),
  ).toBeVisible();
});

test("queues: an email outage fails the citizen in the simple design and not with queues", async ({
  page,
}) => {
  await expect(page.getByTestId("compare-direct-citizen")).toHaveText(
    "sees an error",
  );
  await expect(page.getByTestId("compare-direct-filing")).toHaveText(
    "reaches the court on time",
  );
  await expect(page.getByTestId("compare-queued-citizen")).toHaveText(
    "sees a reference number",
  );
  await page.locator("#compare-failure").selectOption("docgen-down");
  await expect(page.getByTestId("compare-direct-filing")).toHaveText(
    "never reaches the court",
  );
  await expect(page.getByTestId("compare-queued-filing")).toHaveText(
    "reaches the court late",
  );
});

test("gaps: each safeguard closes hazards until none remain", async ({
  page,
}) => {
  const bench = page.locator("#gaps");
  const verdict = page.getByTestId("guard-verdict");
  await expect(verdict).toContainText("6 ways");
  await bench.locator('[data-safeguard="idempotency"]').check();
  await expect(bench.locator('[data-hazard="double-filing"]')).toHaveAttribute(
    "data-covered",
    "true",
  );
  await expect(verdict).toContainText("5 ways");
  await bench.getByRole("button", { name: "Turn everything on" }).click();
  await expect(verdict).toHaveText("Every known gap is closed.");
  await bench.locator('[data-safeguard="alarms"]').uncheck();
  await expect(verdict).toContainText("2 ways");
});

test("network: only the API reaches the database, and the internet reaches only CloudFront", async ({
  page,
}) => {
  const stamp = page.getByTestId("net-stamp");
  await expect(stamp).toHaveText("Blocked");
  await page.locator("#net-from").selectOption("api");
  await expect(stamp).toHaveText("Allowed");
  await page.locator("#net-from").selectOption("internet");
  await page.locator("#net-to").selectOption("alb");
  await expect(stamp).toHaveText("Blocked");
  await page.locator("#net-to").selectOption("cloudfront");
  await expect(stamp).toHaveText("Allowed");
  await page.locator("#net-from").selectOption("portal");
  await page.locator("#net-to").selectOption("court");
  await expect(stamp).toHaveText("Blocked");
});

test("identity: a shared role exposes everything, separate roles contain a break-in", async ({
  page,
}) => {
  const count = page.getByTestId("blast-count");
  await expect(count).toHaveText("4 of 4");
  await page.locator("#blast-shared").uncheck();
  await expect(count).toHaveText("0 of 4");
  await page.locator("#blast-service").selectOption("efiling");
  await expect(count).toHaveText("2 of 4");
  await expect(page.locator('[data-jewel="case-database"]')).toHaveAttribute(
    "data-exposed",
    "false",
  );
});

test("running: three zones, replicas and a NAT gateway per zone survive a zone loss", async ({
  page,
}) => {
  await expect(page.getByTestId("zone-sites")).toHaveText("down");
  await page.locator("#zone-count").selectOption("3");
  await expect(page.getByTestId("zone-sites")).toHaveText("still serving");
  await expect(page.getByTestId("zone-database")).toHaveText("down");
  await page.locator("#zone-replicas").selectOption("2");
  await expect(page.getByTestId("zone-database")).toHaveText(
    "back after failover",
  );
  await expect(page.getByTestId("zone-filings")).toHaveText("paused, not lost");
  await page.locator("#zone-nat").selectOption("per-zone");
  await expect(page.getByTestId("zone-filings")).toHaveText("still flowing");
  await expect(page.getByTestId("zone-documents")).toHaveText("waiting");
});

test("gaps: a ledger keeps the court from receiving one filing twice", async ({
  page,
}) => {
  const count = page.getByTestId("once-count");
  const end = page.getByTestId("once-end");
  await expect(count).toHaveText("2");
  await expect(end).toHaveText("a duplicate case");
  await page.locator("#once-ledger").check();
  await expect(count).toHaveText("1");
  await expect(end).toHaveText("filed");
  await page.locator("#once-lookup").uncheck();
  await expect(count).toHaveText("1");
  await expect(end).toHaveText("set aside for a person");
  await page.locator("#once-scenario").selectOption("timeout-not-received");
  await expect(count).toHaveText("0");
  await page.locator("#once-lookup").check();
  await expect(count).toHaveText("1");
  await expect(end).toHaveText("filed");
});
