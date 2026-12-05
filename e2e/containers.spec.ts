import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/containers");
});

test("hero: a task with no route to ECR stops, a healthy one runs", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Stopped");
  await expect(page.getByTestId("hero-error")).toContainText(
    "CannotPullContainerError",
  );
  await page.locator("#hero-scenario").selectOption("none");
  await expect(stamp).toHaveText("Running");
});

test("tags: latest moves unless the repository is immutable", async ({
  page,
}) => {
  const message = page.getByTestId("tag-message");
  await page
    .getByRole("button", { name: "Push a new build as latest" })
    .click();
  await expect(message).toContainText("now points at");
  await page.locator("#tag-immutable").check();
  await page
    .getByRole("button", { name: "Push a new build as latest" })
    .click();
  await expect(message).toContainText("Rejected");
  await page
    .getByRole("button", { name: /Push a new build as 1\.4\.3/ })
    .click();
  await expect(message).toContainText("Pushed as 1.4.3");
});

test("task size: memory choices follow the CPU", async ({ page }) => {
  await page.locator("#fargate-cpu").selectOption("4096");
  await expect(page.getByTestId("fargate-size")).toContainText(
    '"cpu": "4096", "memory": "8192"',
  );
});

test("roles: sorting gives feedback and a score", async ({ page }) => {
  const row = page
    .locator("div", { hasText: "Pull the image from ECR" })
    .last();
  await row.getByRole("button", { name: "Execution role" }).click();
  await expect(page.getByTestId("role-score")).toHaveText("1 / 6 right");
});

test("deployments: percentages decide the peak, and 100/100 is stuck", async ({
  page,
}) => {
  const summary = page.getByTestId("deploy-summary");
  await expect(summary).toContainText("Peak of 8 tasks");
  await page.locator("#deploy-max").selectOption("100");
  await expect(summary).toContainText("Stuck");
  await page.locator("#deploy-min").selectOption("50");
  await expect(summary).toContainText("never fewer than 2");
});

test("tracer: fixing the network lets the task run, a crash stops it again", async ({
  page,
}) => {
  const stamp = page.getByTestId("tracer-stamp");
  await expect(stamp).toHaveText("Stopped");
  await page.locator("#task-registryReachable").check();
  await expect(stamp).toHaveText("Running");
  await page.locator("#task-processStaysUp").uncheck();
  await expect(page.getByTestId("tracer-error")).toContainText(
    "Essential container",
  );
});

test("capacity: base tasks stay on regular Fargate", async ({ page }) => {
  await expect(page.getByTestId("mix-ondemand")).toHaveText("4");
  await expect(page.getByTestId("mix-spot")).toHaveText("4");
  await setRange(
    page.getByLabel("Number of tasks"),
    2,
    page.getByTestId("mix-count"),
    "2",
  );
  await expect(page.getByTestId("mix-spot")).toHaveText("0");
});
