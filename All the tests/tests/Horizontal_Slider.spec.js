import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Horizontal Slider", async ({ page }) => {
        test.setTimeout(15000);

        // The slider goes from 0 to 5 in steps of 0.5 and the page shows its current value next to it.
        // This test checks the starting position, moves the slider to every possible value and then uses the keyboard arrows.

        await page.getByRole("link", { name: "Horizontal Slider" }).click();
        await expect(page.getByRole("heading", { name: "Horizontal Slider" })).toBeVisible();

        const slider = page.locator("input[type='range']");
        const shownValue = page.locator("#range");

        await expect(slider).toBeVisible();
        await expect(slider).toHaveAttribute("min", "0.0");
        await expect(slider).toHaveAttribute("max", "5.0");
        await expect(slider).toHaveAttribute("step", "0.5");
        await expect(slider).toHaveValue("0");
        await expect(shownValue).toHaveText("0");

        // Every step from 0.5 to 5 (the page shows the plain number: "0.5", "1", "1.5" ... "5")
        for (let value = 0.5; value <= 5; value += 0.5) {
            await slider.fill(String(value));
            await expect(shownValue, `Wrong value shown after setting the slider to ${value}`).toHaveText(String(value));
        }

        // Back to the start
        await slider.fill("0");
        await expect(shownValue).toHaveText("0");

        // Keyboard: arrow right moves the slider one step up, arrow left one step down
        await slider.focus();
        await page.keyboard.press("ArrowRight");
        await expect(shownValue).toHaveText("0.5");
        await page.keyboard.press("ArrowRight");
        await expect(shownValue).toHaveText("1");
        await page.keyboard.press("ArrowLeft");
        await expect(shownValue).toHaveText("0.5");
    });

});
