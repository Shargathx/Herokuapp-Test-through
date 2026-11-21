import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Floating Menu (With Single Menu Assert)", async ({ page }) => {
        // This test makes sure the floating menu stays on the screen when scrolling down, asserting the menu ID

        await page.getByRole("link", { name: "Floating Menu" }).click();

        const menu = page.locator("#menu");
        await expect(menu).toBeInViewport();
        expect(await page.evaluate(() => window.scrollY), "The page should start at the top").toBe(0);

        await page.locator("#page-footer").scrollIntoViewIfNeeded();

        expect(await page.evaluate(() => window.scrollY), "The page did not scroll down").toBeGreaterThan(0);
        await expect(menu).toBeInViewport();
        console.log("The menu is still on the screen after scrolling, closing test...");
    });

});
