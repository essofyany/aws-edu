import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/secrets");
});

test("hero: a plain environment variable is exposed, Secrets Manager is safe", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Exposed");
  await page.locator("#hero-place").selectOption("secret");
  await expect(stamp).toHaveText("Safe");
});

test("leaks: flagging lines reveals which ones leak", async ({ page }) => {
  await page.getByRole("button", { name: /ENV DB_PASSWORD=hunter2/ }).click();
  await page.getByRole("button", { name: /LOG_LEVEL/ }).click();
  await expect(page.getByTestId("leak-score")).toHaveText("1 of 4 leaks found");
});

test("access: a customer managed key needs kms:Decrypt as well", async ({
  page,
}) => {
  const stamp = page.getByTestId("access-stamp");
  await expect(stamp).toHaveText("Deny");
  await page.locator("#access-keyAllows").check();
  await expect(stamp).toHaveText("Allow");
  await page.locator("#access-resourceDeny").check();
  await expect(stamp).toHaveText("Deny");
});

test("delivery: only the fetching task survives a rotation without a deployment", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Rotate the secret" }).click();
  await expect(page.getByTestId("delivery-injected")).toHaveText("login fails");
  await expect(page.getByTestId("delivery-fetched")).toHaveText("login fails");
  await page.getByRole("button", { name: /cache expires/ }).click();
  await expect(page.getByTestId("delivery-fetched")).toHaveText("connected");
  await expect(page.getByTestId("delivery-injected")).toHaveText("login fails");
  await page.getByRole("button", { name: "Force a new deployment" }).click();
  await expect(page.getByTestId("delivery-injected")).toHaveText("connected");
});

test("paths: a narrow policy opens fewer parameters", async ({ page }) => {
  const count = page.getByTestId("param-count");
  await expect(count).toContainText("3 of 6");
  await page.locator("#param-policy").selectOption("2");
  await expect(count).toContainText("1 of 6");
  await page.locator("#param-policy").selectOption("3");
  await expect(count).toContainText("6 of 6");
});
