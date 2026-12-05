import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/traffic");
});

test("hero: an empty target group gives 503, a complete path gives 200", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("503");
  await page.locator("#hero-scenario").selectOption("none");
  await expect(stamp).toHaveText("200 OK");
  await page.locator("#hero-scenario").selectOption("dns");
  await expect(page.getByTestId("hero-sees")).toContainText("NXDOMAIN");
});

test("records: alias at the bare domain, and no CNAME there", async ({
  page,
}) => {
  await expect(page.locator('[data-record="Alias"]')).toContainText("use this");
  await expect(page.locator('[data-record="CNAME"]')).toHaveAttribute(
    "data-ok",
    "false",
  );
  await page.locator("#record-target").selectOption("domain");
  await expect(page.getByTestId("record-none")).toBeVisible();
  await page.locator("#record-name").selectOption("sub");
  await expect(page.locator('[data-record="CNAME"]')).toContainText("use this");
});

test("ttl: the old answer lingers until the TTL has passed", async ({
  page,
}) => {
  const status = page.getByTestId("ttl-status");
  await expect(status).toContainText("old address");
  await setRange(
    page.getByLabel("Minutes since the change"),
    60,
    page.getByTestId("ttl-elapsed"),
    "60",
  );
  await expect(status).toContainText("Everyone gets the new address");
});

test("routing: failover moves everyone when the primary breaks", async ({
  page,
}) => {
  await expect(page.getByTestId("share-ireland")).toHaveText("100%");
  await page.locator("#routing-healthy-ireland").uncheck();
  await expect(page.getByTestId("share-virginia")).toHaveText("100%");
  await page.locator("#routing-policy").selectOption("simple");
  await expect(page.getByTestId("share-ireland")).toHaveText("50%");
});

test("certificates: a wildcard does not cover the bare domain", async ({
  page,
}) => {
  const verdict = page.getByTestId("cert-verdict");
  await expect(verdict).toHaveText("browser warning");
  await page
    .locator("#certs")
    .getByRole("button", { name: "api.acme.example", exact: true })
    .click();
  await expect(verdict).toHaveText("padlock");
  await page.locator("#cert-host").fill("acme.example");
  await page.locator("#cert-name-apex").check();
  await expect(verdict).toHaveText("padlock");
});

test("rules: the lowest priority number that matches wins", async ({
  page,
}) => {
  const result = page.getByTestId("rule-result");
  await expect(result).toContainText("api tasks");
  await page.getByRole("button", { name: "/orders/42" }).click();
  await expect(result).toContainText("orders tasks");
  await page.locator("#rule-host").selectOption("www.acme.example");
  await expect(result).toContainText("web tasks");
  await page.locator("#rule-path").fill("/admin/x");
  await expect(result).toContainText("403");
});

test("health checks: stricter settings react faster", async ({ page }) => {
  const summary = page.getByTestId("health-summary");
  await expect(summary).toContainText(
    "30 seconds of traffic went to a broken task",
  );
  await expect(summary).toContainText("idle for 120 seconds");
  await page.locator("#health-healthy").selectOption("2");
  await expect(summary).toContainText("idle for 30 seconds");
});

test("tracer: each broken link has its own status", async ({ page }) => {
  const stamp = page.getByTestId("tracer-stamp");
  await expect(stamp).toHaveText("504");
  await page.locator("#path-targetReachable").check();
  await expect(stamp).toHaveText("200 OK");
  await page.locator("#path-certValid").uncheck();
  await expect(stamp).toHaveText("TLS error");
});
