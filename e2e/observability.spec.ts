import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/observability");
});

test("hero: EC2 memory is a blind spot, CPU is visible", async ({ page }) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Blind spot");
  await page.locator("#hero-signal").selectOption("ec2-cpu");
  await expect(stamp).toHaveText("Visible");
  await page.locator("#hero-signal").selectOption("fargate-host");
  await expect(page.getByTestId("hero-visibility")).toHaveText("Not possible.");
});

test("statistics: the average hides what p99 shows", async ({ page }) => {
  const value = page.getByTestId("stat-value");
  await expect(value).toContainText("Average: 229 ms");
  await page.getByRole("button", { name: "p99" }).click();
  await expect(value).toContainText("p99: 2400 ms");
  await page.getByRole("button", { name: "p50" }).click();
  await expect(value).toContainText("p50: 62 ms");
});

test("logs: filtering and counting builds a Logs Insights query", async ({
  page,
}) => {
  await page.locator("#log-level").selectOption("ERROR");
  await expect(page.getByTestId("log-count")).toHaveText("5");
  await page.locator("#log-group").selectOption("route");
  await expect(page.getByTestId("log-query")).toContainText(
    "stats count(*) by route",
  );
  await expect(page.getByTestId("log-groups")).toContainText("/export");
});

test("alarms: a patient rule fires less often", async ({ page }) => {
  const fired = page.getByTestId("alarm-fired");
  await expect(fired).toHaveText("The alarm fired 2 times.");
  await page.locator("#alarm-window").selectOption("2");
  await expect(fired).toHaveText("The alarm fired 1 time.");
});

test("visibility: the matrix filters by service", async ({ page }) => {
  const counts = page.getByTestId("matrix-counts");
  await page
    .locator("#visibility")
    .getByRole("button", { name: "EC2", exact: true })
    .click();
  await expect(counts).toContainText("2 there by default");
  await expect(counts).toContainText("3 must be turned on");
  await expect(page.locator("#visibility")).toContainText(
    "Memory use of an instance",
  );
});

test("cloudtrail: object downloads appear only with data events on", async ({
  page,
}) => {
  const count = page.getByTestId("trail-count");
  await expect(count).toHaveText("5 events found.");
  await page.locator("#trail-data").check();
  await expect(count).toHaveText("8 events found.");
  await page.locator("#trail-who").selectOption("anonymous");
  await expect(count).toHaveText("2 events found.");
});
