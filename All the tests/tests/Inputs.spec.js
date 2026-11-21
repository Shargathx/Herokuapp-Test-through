import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Inputs", async ({ page }) => {
        test.setTimeout(15000);

        // This test will navigate to Inputs page, inserts a base value and then uses keyboard arrows to change said value to 25 and back to 0
        // (and one step further down to -1, since a number field accepts negative numbers)

        await page.getByRole("link", { name: "Inputs", exact: true }).click();   // exact, because the site also has a "Read-only Inputs" link
        await expect(page.locator("#content")).toBeVisible();

        const numberField = page.locator("//div[@class='example']//input[@type='number']");
        await expect(numberField).toBeVisible();
        await expect(numberField).toHaveValue("");

        await numberField.fill("0");
        await expect(numberField).toHaveValue("0");

        const maxValue = 25;

        console.log("Increasing value...");
        for (let expected = 1; expected <= maxValue; expected++) {
            await numberField.press("ArrowUp");
            await expect(numberField, `Wrong value after ${expected} ArrowUp presses`).toHaveValue(String(expected));
        }

        console.log("Decreasing value...");
        for (let expected = maxValue - 1; expected >= 0; expected--) {
            await numberField.press("ArrowDown");
            await expect(numberField, `Wrong value after pressing ArrowDown down to ${expected}`).toHaveValue(String(expected));
        }

        await numberField.press("ArrowDown");
        await expect(numberField).toHaveValue("-1");
    });

});
