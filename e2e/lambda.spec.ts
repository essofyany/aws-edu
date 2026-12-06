import { expect, test } from "@playwright/test";
import { setRange } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/lambda");
});

test("hero: short event-driven work fits, long, large and connected work does not", async ({
  page,
}) => {
  const stamp = page.getByTestId("hero-stamp");
  await expect(stamp).toHaveText("Good fit");
  await page.locator("#hero-job").selectOption("report");
  await expect(stamp).toHaveText("Good fit");
  await page.locator("#hero-job").selectOption("video");
  await expect(stamp).toHaveText("Too long");
  await page.locator("#hero-job").selectOption("socket");
  await expect(stamp).toHaveText("Wrong shape");
  await page.locator("#hero-job").selectOption("api");
  await expect(stamp).toHaveText("Costs more");
});

test("invocation: asynchronous failures are dropped unless there is a destination", async ({
  page,
}) => {
  const end = page.getByTestId("invoke-end");
  await expect(end).toHaveText("The event is thrown away");
  await expect(page.getByTestId("invoke-attempts")).toHaveText("3 tries");
  await page.locator("#invoke-net").check();
  await expect(end).toHaveText("A record goes to the destination");
  await page.locator('[data-invoke="sync"]').click();
  await expect(end).toHaveText("The caller gets the error");
  await expect(page.getByTestId("invoke-attempts")).toHaveText("1 try");
});

test("cold starts: simultaneous requests each need an environment", async ({
  page,
}) => {
  const bench = page.locator("#cold");
  await bench.getByRole("button", { name: "Send one request" }).click();
  await expect(page.getByTestId("pool-cold")).toHaveText("1");
  await bench.getByRole("button", { name: "Send one request" }).click();
  await expect(page.getByTestId("pool-cold")).toHaveText("0");
  await bench.getByRole("button", { name: "Send three at once" }).click();
  await expect(page.getByTestId("pool-cold")).toHaveText("2");
  await expect(page.getByTestId("pool-size")).toHaveText("3");
  await bench.getByRole("button", { name: "Wait a long while" }).click();
  await expect(page.getByTestId("pool-size")).toHaveText("0");
});

test("cost: a function wins when mostly idle and loses when always busy", async ({
  page,
}) => {
  await expect(page.getByTestId("cost-lambda")).toHaveText("$1.87");
  await expect(page.getByTestId("cost-winner")).toHaveText("Lambda is cheaper");
  await page.locator("#cost-volume").selectOption("20000000");
  await expect(page.getByTestId("cost-winner")).toHaveText(
    "the container is cheaper",
  );
  await page.locator("#cost-volume").selectOption("1000000");
  await page.locator("#cost-free").check();
  await expect(page.getByTestId("cost-lambda")).toHaveText("$0.00");
});

test("limits: a 4 MB event fits a synchronous call but not an asynchronous one", async ({
  page,
}) => {
  const verdict = page.getByTestId("limit-verdict");
  await expect(verdict).toHaveText("It does not fit in a function.");
  await page.locator("#limit-invocation").selectOption("sync");
  await expect(verdict).toHaveText("It fits in a function.");
  await page.locator("#limit-time").selectOption("7200");
  await expect(verdict).toHaveText("It does not fit in a function.");
});

test("concurrency: slow requests need more environments and a low limit throttles", async ({
  page,
}) => {
  await expect(page.getByTestId("conc-needed")).toHaveText("20");
  await page.locator("#conc-ms").selectOption("3000");
  await expect(page.getByTestId("conc-needed")).toHaveText("300");
  await page.locator("#conc-limit").selectOption("100");
  await expect(page.getByTestId("conc-running")).toHaveText("100");
  await expect(page.getByTestId("conc-refused")).toHaveText("67%");
  await setRange(
    page.locator("#conc-rps"),
    0,
    page.getByTestId("conc-rps"),
    "0",
  );
  await expect(page.getByTestId("conc-refused")).toHaveText("0%");
});
