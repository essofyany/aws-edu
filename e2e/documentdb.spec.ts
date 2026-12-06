import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/documentdb");
});

test("hero: the driver default needs a change on 5.0 and works on 8.0", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Change it");
  await page.locator("#hero-engine").selectOption("8.0");
  await expect(stamp).toHaveText("Works");
  await page.locator("#hero-feature").selectOption("admin-db");
  await expect(stamp).toHaveText("Unsupported");
});

test("architecture: a replica turns an outage into a pause", async ({
  page,
}) => {
  const writes = page.getByTestId("failure-writes");
  await page
    .getByRole("button", { name: "The primary instance crashes" })
    .click();
  await expect(writes).toHaveText("Down for minutes");
  await page.locator("#failure-replicas").selectOption("1");
  await page
    .getByRole("button", { name: "The primary instance crashes" })
    .click();
  await expect(writes).toHaveText("Writes pause briefly");
});

test("connecting: retryable writes stop a 5.0 connection until switched off", async ({
  page,
}) => {
  const stamp = page.getByTestId("connect-stamp");
  await expect(stamp).toHaveText("Refused");
  await expect(page.getByTestId("connect-error")).toContainText(
    "Retryable writes are not supported",
  );
  await page.locator("#connect-retryWritesOff").check();
  await expect(stamp).toHaveText("Connected");
});

test("reads: writes always go to the primary, reads follow the preference", async ({
  page,
}) => {
  const target = page.getByTestId("route-target");
  await expect(target).toHaveText("Goes to the primary.");
  await page.locator("#route-preference").selectOption("secondaryPreferred");
  await expect(target).toHaveText("Goes to one of the replicas.");
  await page.locator("#route-operation").selectOption("write");
  await expect(target).toHaveText("Goes to the primary.");
});

test("compatibility: the engine switch changes two rows", async ({ page }) => {
  const row = page.locator('[data-feature="lookup-correlated"]');
  await expect(row).toHaveAttribute("data-status", "no");
  await page.locator("#matrix-engine-8").check();
  await expect(row).toHaveAttribute("data-status", "works");
  await expect(
    page.locator('[data-feature="retryable-writes"]'),
  ).toHaveAttribute("data-status", "works");
});

test("cost: I/O-Optimized wins past a quarter of the bill", async ({
  page,
}) => {
  const best = page.getByTestId("storage-best");
  await expect(best).toContainText("Standard");
  await setRange(
    page.getByLabel("Share of the bill that is I/O"),
    40,
    page.getByTestId("storage-share"),
    "40%",
  );
  await expect(best).toContainText("I/O-Optimized");
});

test("backups: only mistakes inside the retention period are recoverable", async ({
  page,
}) => {
  const stamp = page.getByTestId("restore-stamp");
  await expect(stamp).toHaveText("Gone");
  await page.locator("#restore-retention").selectOption("35");
  await expect(stamp).toHaveText("Recoverable");
});

test("migration: downtime and size decide the approach", async ({ page }) => {
  const approach = page.getByTestId("plan-approach");
  await expect(approach).toContainText("Online");
  await page.locator("#plan-size").selectOption("2");
  await expect(approach).toContainText("Hybrid");
  await page.locator("#plan-downtime-yes").check();
  await expect(approach).toContainText("Offline");
});
