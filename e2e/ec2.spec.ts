import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/ec2");
});

test("hero: a stop loses the public IP but keeps the root disk", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Lost");
  await page.locator("#hero-thing").selectOption("rootVolume");
  await expect(stamp).toHaveText("Kept");
  await page.locator("#hero-action").selectOption("terminate");
  await expect(stamp).toHaveText("Lost");
});

test("types: the name and size follow the choices", async ({ page }) => {
  await expect(page.getByTestId("type-name")).toHaveText("m7g.large");
  await page.getByLabel("Memory optimized").check();
  await page.locator("#type-size").selectOption("2xlarge");
  await expect(page.getByTestId("type-name")).toHaveText("r7g.2xlarge");
  await expect(page.getByTestId("type-spec")).toContainText(
    "8 vCPU and 64 GiB",
  );
});

test("lifecycle: stop pauses compute, start brings a new public IP", async ({
  page,
}) => {
  const ip = page.getByTestId("public-ip");
  const before = await ip.textContent();
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(page.getByTestId("bill-compute")).toHaveText("Paused");
  await expect(page.getByTestId("bill-storage")).toHaveText("Running up");
  await expect(ip).toHaveText("none");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(ip).not.toHaveText("none");
  expect(await ip.textContent()).not.toBe(before);
});

test("disks: a volume crosses zones only through a snapshot", async ({
  page,
}) => {
  const message = page.getByTestId("ebs-message");
  await page
    .getByRole("button", { name: "Attach vol-data to the new server" })
    .click();
  await expect(message).toContainText("Refused");
  await page.getByRole("button", { name: "Take a snapshot" }).click();
  await page
    .getByRole("button", { name: "Create a volume from it in zone b" })
    .click();
  await page.getByRole("button", { name: "Attach the copy" }).click();
  await expect(message).toContainText("Attached");
});

test("connect: Session Manager works where SSH cannot", async ({ page }) => {
  const stamp = page.getByTestId("connect-stamp");
  await expect(stamp).toHaveText("No way in");
  await page.getByLabel("Session Manager").check();
  await expect(stamp).toHaveText("Connected");
});

test("pricing: a commitment wins only for long hours", async ({ page }) => {
  const best = page.getByTestId("pricing-best");
  await expect(best).toContainText("On-Demand");
  await setRange(
    page.getByLabel("Hours per day"),
    20,
    page.getByTestId("pricing-hours"),
    "20",
  );
  await expect(best).toContainText("Savings Plan");
});

test("scaling: two fixed servers drown, Auto Scaling adds more", async ({
  page,
}) => {
  await setRange(
    page.getByLabel("Requests per second"),
    500,
    page.getByTestId("scaling-load"),
    "500",
  );
  await expect(page.getByTestId("scaling-status")).toContainText("Overloaded");
  await page.locator("#scaling-auto").check();
  await expect(page.getByTestId("scaling-status")).toHaveText("Healthy");
  await expect(page.getByTestId("scaling-count")).toHaveText("8");
});
