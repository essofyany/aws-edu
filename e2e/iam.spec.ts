import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/iam");
});

test("home page links to the IAM guide", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /IAM/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Who can do",
  );
});

test("hero stamp follows the request", async ({ page }) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Deny");
  await page.getByLabel("Action", { exact: true }).selectOption("read");
  await expect(stamp).toHaveText("Allow");
});

test("an explicit deny beats admin once Sara joins Developers", async ({
  page,
}) => {
  await page.getByLabel("Who", { exact: true }).selectOption("sara");
  await expect(page.getByTestId("hero-stamp")).toHaveText("Allow");

  await page.getByLabel("Sara in Developers").check();
  await expect(
    page.getByText("Sara can no longer delete production data"),
  ).toBeVisible();
  await expect(page.getByTestId("hero-stamp")).toHaveText("Deny");
});

test("simulator: boundary blocks an action outside S3", async ({ page }) => {
  const stamp = page.getByTestId("sim-stamp");
  await expect(stamp).toHaveText("Allow");
  await page.getByLabel("The request: someone wants to").selectOption("stop");
  await expect(stamp).toHaveText("Deny");
  await page.getByLabel(/AdminAll/).check();
  await expect(stamp).toHaveText("Allow");
  await page.getByLabel(/S3OnlyBoundary/).check();
  await expect(stamp).toHaveText("Deny");
});

test("policy builder writes the JSON", async ({ page }) => {
  await page.getByLabel("Deny", { exact: true }).check();
  await page.getByLabel("DeleteObject").check();
  const json = page.getByTestId("builder-json");
  await expect(json).toContainText('"Effect": "Deny"');
  await expect(json).toContainText("s3:DeleteObject");
});

test("the secret access key is shown only once", async ({ page }) => {
  await page.getByRole("button", { name: "Create access key" }).click();
  await expect(page.getByTestId("key-secret")).toContainText("EXAMPLEKEY");
  await page.getByRole("button", { name: /Close the dialog/ }).click();
  await expect(page.getByTestId("key-secret")).not.toContainText("EXAMPLEKEY");
});

test("quiz keeps score", async ({ page }) => {
  await page.getByRole("button", { name: "Nothing at all" }).click();
  await expect(page.getByTestId("quiz-score")).toHaveText("1 / 7 correct");
});
