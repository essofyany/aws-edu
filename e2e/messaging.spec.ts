import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/messaging");
});

test("hero: a crash is retried, a slow job runs twice, a forgotten queue loses messages", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Retried");
  await page.locator("#hero-fate").selectOption("slow");
  await expect(stamp).toHaveText("Done twice");
  await page.locator("#hero-fate").selectOption("forgotten");
  await expect(stamp).toHaveText("Lost");
});

test("queues: three crashes send a message to the dead-letter queue, and redrive brings it back", async ({
  page,
}) => {
  const bench = page.locator("#queues");
  const take = bench.getByRole("button", { name: "Worker takes one" });
  const crash = bench.getByRole("button", { name: "Worker crashes" });
  const dlq = bench.locator('[data-lane="dlq"]');

  await take.click();
  await expect(bench.locator('[data-lane="inflight"]')).toContainText("(1)");
  await crash.click();
  await expect(page.getByTestId("queue-message")).toContainText(
    "back for another worker",
  );
  for (let i = 0; i < 2; i++) {
    await take.click();
    await crash.click();
  }
  await expect(dlq).toContainText("(1)");
  await expect(page.getByTestId("queue-message")).toContainText(
    "dead-letter queue",
  );
  await bench.getByRole("button", { name: "Redrive dead letters" }).click();
  await expect(dlq).toContainText("(0)");
});

test("timeouts: a job longer than the timeout runs more than once", async ({
  page,
}) => {
  const result = page.getByTestId("timeout-result");
  await expect(result).toHaveText("The job runs more than once.");
  await page.locator("#timeout-visibility").selectOption("180");
  await expect(result).toHaveText("The job runs once.");
});

test("ordering: a standard queue allows out-of-order work, FIFO locks the group", async ({
  page,
}) => {
  const bench = page.locator("#ordering");
  const message = (id: string) => bench.locator(`[data-message="${id}"]`);

  await message("A3").click();
  await message("A1").click();
  await expect(page.getByTestId("fifo-warning")).toBeVisible();

  await page.locator("#fifo-type-fifo").check();
  await expect(message("A2")).toHaveAttribute("data-state", "locked");
  await message("A1").click();
  await expect(message("B1")).toHaveAttribute("data-state", "open");
  await expect(message("A2")).toHaveAttribute("data-state", "locked");
  await message("A1").click();
  await expect(message("A2")).toHaveAttribute("data-state", "open");
  await expect(page.getByTestId("fifo-warning")).toHaveCount(0);
});

test("fan-out: filter policies decide who gets a copy", async ({ page }) => {
  const count = page.getByTestId("fanout-count");
  const fraud = page.locator('[data-subscriber="fraud-queue"]');
  await expect(count).toHaveText("3 of 5 subscribers receive it.");
  await expect(fraud).toHaveAttribute("data-delivered", "false");
  await page.locator("#fanout-amount").selectOption("5000");
  await expect(fraud).toHaveAttribute("data-delivered", "true");
  await page.locator("#fanout-country").selectOption("FR");
  await expect(count).toHaveText("5 of 5 subscribers receive it.");
  await page.locator("#fanout-type").selectOption("order_cancelled");
  await expect(count).toHaveText("3 of 5 subscribers receive it.");
});

test("events: rules match on content, and unmatched events are dropped", async ({
  page,
}) => {
  const count = page.getByTestId("rule-count");
  await expect(count).toHaveText("1 rule matches.");
  await expect(
    page.locator('[data-rule="alert-stopped-tasks"]'),
  ).toHaveAttribute("data-matched", "true");
  await page.locator("#rule-event").selectOption("1");
  await expect(count).toHaveText("No rule matches, so the event is dropped.");
  await page.locator("#rule-event").selectOption("2");
  await expect(page.locator('[data-rule="make-thumbnails"]')).toHaveAttribute(
    "data-matched",
    "true",
  );
  await page.locator("#rule-event").selectOption("3");
  await expect(count).toHaveText("No rule matches, so the event is dropped.");
  await page.locator("#rule-event").selectOption("4");
  await expect(count).toHaveText("2 rules match.");
});

test("workers: scaling on the backlog keeps up where a fixed fleet falls behind", async ({
  page,
}) => {
  const status = page.getByTestId("scale-status");
  await expect(status).toHaveText("Falling behind");
  await expect(page.getByTestId("scale-backlog")).toHaveText("960");
  await page.locator("#scale-auto").check();
  await expect(status).toHaveText("Keeping up");
  await expect(page.getByTestId("scale-workers")).toHaveText("10");
  await setRange(
    page.locator("#scale-rate"),
    300,
    page.getByTestId("scale-rate"),
    "300",
  );
  await expect(page.getByTestId("scale-workers")).toHaveText("25");
  await expect(status).toHaveText("Keeping up");
});
