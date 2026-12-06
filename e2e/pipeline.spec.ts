import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/pipeline");
});

test("hero: a good push deploys, a bad version rolls back or hangs, a wrong trust policy is denied", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  const hero = page.locator("#start");
  await expect(stamp).toHaveText("Deployed");
  await page.locator("#hero-scenario").selectOption("broken");
  await expect(stamp).toHaveText("Rolled back");
  await page.locator("#hero-scenario").selectOption("stuck");
  await expect(stamp).toHaveText("Stuck");
  await page.locator("#hero-scenario").selectOption("trust");
  await expect(stamp).toHaveText("Denied");
  await expect(hero.locator('[data-stage="login"]')).toHaveAttribute(
    "data-status",
    "failed",
  );
  await expect(hero.locator('[data-stage="build"]')).toHaveAttribute(
    "data-status",
    "skipped",
  );
});

test("workflow: a pull request is only tested, a push to main deploys", async ({
  page,
}) => {
  const outcome = page.getByTestId("runner-outcome");
  await expect(outcome).toHaveText("Tested only.");
  await page.locator("#runner-event").selectOption("main");
  await expect(outcome).toHaveText("Deployed.");
  await page.locator("#runner-tests").uncheck();
  await expect(outcome).toHaveText("Stopped.");
});

test("login: a names-only trust policy refuses a new repository", async ({
  page,
}) => {
  const stamp = page.getByTestId("trust-stamp");
  await expect(page.getByTestId("trust-sub")).toHaveText(
    "repo:acme@1001/api@2002:ref:refs/heads/main",
  );
  await expect(stamp).toHaveText("Assumed");
  await page.locator("#trust-pattern").selectOption("1");
  await expect(stamp).toHaveText("Denied");
  await page.locator("#trust-format").selectOption("old");
  await expect(stamp).toHaveText("Assumed");
});

test("login: an environment replaces the branch in the subject, and wildcards let pull requests in", async ({
  page,
}) => {
  const stamp = page.getByTestId("trust-stamp");
  await page.locator("#trust-pattern").selectOption("2");
  await expect(stamp).toHaveText("Denied");
  await page.locator("#trust-env").selectOption("production");
  await expect(page.getByTestId("trust-sub")).toHaveText(
    "repo:acme@1001/api@2002:environment:production",
  );
  await expect(stamp).toHaveText("Assumed");

  await page.locator("#trust-env").selectOption("");
  await page.locator("#trust-event").selectOption("pr");
  await page.locator("#trust-pattern").selectOption("0");
  await expect(stamp).toHaveText("Denied");
  await page.locator("#trust-pattern").selectOption("3");
  await expect(stamp).toHaveText("Assumed");
  await expect(page.getByTestId("trust-scope")).toContainText("wide");
});

test("images: rolling back does nothing with latest and works with SHA tags", async ({
  page,
}) => {
  const bench = page.locator("#images");
  const deploy = bench.getByRole("button", { name: "Deploy the next version" });
  const back = bench.getByRole("button", { name: "Roll back one revision" });
  const running = page.getByTestId("tag-running");

  await deploy.click();
  await expect(running).toHaveText("version 2");
  await back.click();
  await expect(running).toHaveText("version 2");
  await expect(page.getByTestId("tag-verdict")).toHaveText(
    "the rollback changed nothing",
  );

  await page.locator("#tag-strategy-sha").check();
  await deploy.click();
  await back.click();
  await expect(running).toHaveText("version 1");
  await expect(page.getByTestId("tag-verdict")).toHaveText(
    "the rollback worked",
  );
});

test("images: copying the manifests first keeps the install cached", async ({
  page,
}) => {
  const total = page.getByTestId("cache-total");
  await expect(total).toHaveText("92 s");
  await page.locator("#cache-order-ordered").check();
  await expect(total).toHaveText("32 s");
  await page.locator("#cache-changed").selectOption("nothing");
  await expect(total).toHaveText("0 s");
});

test("failure: the breaker rolls back, and without it the deployment hangs", async ({
  page,
}) => {
  const stamp = page.getByTestId("deploy-stamp");
  await expect(stamp).toHaveText("Rolled back");
  await expect(page.getByTestId("deploy-threshold")).toHaveText("3");
  await page.locator("#deploy-desired").selectOption("25");
  await expect(page.getByTestId("deploy-threshold")).toHaveText("13");
  await page.locator("#deploy-rollback").uncheck();
  await expect(stamp).toHaveText("Failed");
  await page.locator("#deploy-breaker").uncheck();
  await expect(stamp).toHaveText("Stuck");
  await expect(page.getByTestId("deploy-serving")).toHaveText(
    "the old version",
  );
  await page.locator("#deploy-version").selectOption("ok");
  await expect(stamp).toHaveText("Completed");
});

test("permissions: a missing PassRole blocks the register step, and admin is flagged", async ({
  page,
}) => {
  const verdict = page.getByTestId("perm-verdict");
  const bench = page.locator("#permissions");
  await expect(verdict).toHaveText("It deploys, with nothing to spare.");
  await bench.locator('[data-grant="iam:PassRole"]').uncheck();
  await expect(verdict).toHaveText("Blocked at: Register the task definition.");
  await bench.getByRole("button", { name: "AdministratorAccess" }).click();
  await expect(verdict).toHaveText(
    "It deploys, and can do far more than deploy.",
  );
  await bench.getByRole("button", { name: "Nothing" }).click();
  await expect(verdict).toHaveText("Blocked at: Log in to ECR.");
});
