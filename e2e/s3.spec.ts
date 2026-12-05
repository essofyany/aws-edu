import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/s3");
});

test("hero: a stranger gets 403, Amina gets the file", async ({ page }) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("403");
  await page.locator("#hero-who").selectOption("amina");
  await expect(stamp).toHaveText("200 OK");
});

test("keys: folders come from prefixes", async ({ page }) => {
  const listing = page.getByTestId("key-listing");
  await expect(listing).toContainText("index.html");
  await listing.getByRole("button", { name: /2026/ }).click();
  await listing.getByRole("button", { name: /q1/ }).click();
  await expect(listing).toContainText("data.csv");
  await expect(listing).not.toContainText("index.html");
});

test("bucket names: rules are checked as you type", async ({ page }) => {
  const verdict = page.getByTestId("bucket-name-verdict");
  await expect(verdict).toHaveText("not allowed");
  await page.locator("#bucket-name").fill("acme-reports");
  await expect(verdict).toHaveText("valid name");
});

test("versioning: a delete is final without it and reversible with it", async ({
  page,
}) => {
  const stamp = page.getByTestId("version-stamp");
  await page.getByRole("button", { name: "Delete report.pdf" }).click();
  await expect(stamp).toHaveText("404");
  await expect(page.getByTestId("version-list")).toContainText("gone");

  await page.locator("#versioning-on").check();
  await page.getByRole("button", { name: "Delete report.pdf" }).click();
  await expect(stamp).toHaveText("404");
  await page.getByRole("button", { name: "Remove the delete marker" }).click();
  await expect(stamp).toHaveText("200 OK");
});

test("classes: rare reads that can wait go to Deep Archive", async ({
  page,
}) => {
  await expect(page.getByTestId("class-pick")).toHaveText("S3 Standard-IA");
  await page.locator("#class-access").selectOption("rarely");
  await page.locator("#class-retrieval").selectOption("hours");
  await expect(page.getByTestId("class-pick")).toHaveText(
    "S3 Glacier Deep Archive",
  );
});

test("lifecycle: an aged object has moved to Glacier", async ({ page }) => {
  await expect(page.getByTestId("lifecycle-stage")).toHaveText(
    "S3 Glacier Flexible Retrieval",
  );
  await page.locator("#lifecycle-toGlacier").uncheck();
  await expect(page.getByTestId("lifecycle-stage")).toHaveText(
    "S3 Standard-IA",
  );
});

test("access: the bucket goes public only when both switches are flipped, and the hero agrees", async ({
  page,
}) => {
  const stamp = page.getByTestId("access-stamp");
  await expect(stamp).toHaveText("403");
  await page.locator("#bucket-publicReadPolicy").check();
  await expect(stamp).toHaveText("403");
  await page.locator("#bucket-blockPublicAccess").uncheck();
  await expect(stamp).toHaveText("200 OK");
  await expect(page.getByTestId("bucket-exposure")).toHaveText(
    "bucket is public",
  );
  await expect(page.getByTestId("hero-stamp")).toHaveText("200 OK");
});
