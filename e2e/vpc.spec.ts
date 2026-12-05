import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/vpc");
});

test("hero: the internet cannot reach the database, but can reach the web server", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Blocked");
  await page.locator("#hero-to").selectOption("web");
  await expect(stamp).toHaveText("Reaches");
});

test("zones: one server dies with its zone, two survive", async ({ page }) => {
  const status = page.getByTestId("az-status");
  await page.getByRole("button", { name: "Cut the power" }).first().click();
  await expect(status).toHaveText("Your site is down");
  await page.locator("#az-server-b").check();
  await expect(status).toHaveText("Your site is up");
});

test("cidr: a /24 has 251 usable addresses", async ({ page }) => {
  const slider = page.getByLabel("Prefix length");
  // Retry: a value set before React hydrates the page is not picked up.
  await expect(async () => {
    await slider.fill("24");
    await expect(page.getByTestId("cidr-value")).toHaveText("10.0.0.0/24", {
      timeout: 500,
    });
  }).toPass();
  await expect(
    page.locator("#cidr").getByText("251", { exact: true }),
  ).toBeVisible();
});

test("routes: no default route drops internet traffic", async ({ page }) => {
  const result = page.getByTestId("route-result");
  await expect(result).toContainText("igw-0a1b");
  await page.getByLabel("No default route").check();
  await expect(result).toContainText("The packet is dropped");
});

test("security group: SSH is closed to strangers until a risky rule opens it", async ({
  page,
}) => {
  const stamp = page.getByTestId("sg-stamp");
  await expect(stamp).toHaveText("Deny");
  await page.locator("#sg-rule-web-ssh-any").check();
  await expect(stamp).toHaveText("Allow");
});

test("tracer: removing the NAT gateway cuts the app server off, and the hero agrees", async ({
  page,
}) => {
  const stamp = page.getByTestId("tracer-stamp");
  await expect(stamp).toHaveText("Reaches");
  await page.locator("#net-natGateway").uncheck();
  await expect(stamp).toHaveText("Blocked");

  await page.locator("#hero-from").selectOption("app");
  await page.locator("#hero-to").selectOption("internet");
  await expect(page.getByTestId("hero-stamp")).toHaveText("Blocked");

  await page.getByRole("button", { name: "Repair everything" }).click();
  await expect(stamp).toHaveText("Reaches");
});
