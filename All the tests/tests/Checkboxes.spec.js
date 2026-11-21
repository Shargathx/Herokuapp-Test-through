import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Checkboxes", async ({ page }) => {

        // Test asserts the starting state (first box unchecked, second box checked), checks and unchecks the boxes and asserts the new state

        await page.getByRole("link", { name: "Checkboxes" }).click();
        await expect(page.locator("#checkboxes")).toBeVisible();

        const checkboxes = page.locator('input[type="checkbox"]');
        await expect(checkboxes).toHaveCount(2);

        const first = checkboxes.first();
        const last = checkboxes.last();

        await expect(first).not.toBeChecked();
        await expect(last).toBeChecked();

        await first.check();
        await last.uncheck();
        await expect(first).toBeChecked();
        await expect(last).not.toBeChecked();

        // and back again
        await first.uncheck();
        await last.check();
        await expect(first).not.toBeChecked();
        await expect(last).toBeChecked();
    });

});
