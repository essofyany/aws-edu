import { expect, type Locator } from "@playwright/test";

/**
 * Moves a range input and waits for the page to show the result.
 * Retries through React hydration, and goes via the minimum each time,
 * because React ignores a change to a value it has already recorded.
 */
export async function setRange(
  slider: Locator,
  value: number,
  shown: Locator,
  text: string,
) {
  await expect(async () => {
    await slider.fill((await slider.getAttribute("min")) ?? "0");
    await slider.fill(String(value));
    await expect(shown).toHaveText(text, { timeout: 500 });
  }).toPass();
}
