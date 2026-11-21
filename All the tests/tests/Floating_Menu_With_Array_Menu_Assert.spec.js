import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Floating Menu (With Array Menu Assert)", async ({ page }) => {
        //  This test makes sure the floating menu stays on the screen when scrolling down, asserting all the elements of the floating menu

        await page.getByRole("link", { name: "Floating Menu" }).click();

        const elements = [
            page.locator("//a[@href='#home']"),
            page.locator("//a[@href='#news']"),
            page.locator("//a[@href='#contact']"),
            page.locator("//a[@href='#about']"),
        ];

        for (const item of elements) {
            await expect(item).toBeInViewport();
        }

        await page.locator("#page-footer").scrollIntoViewIfNeeded();
        expect(await page.evaluate(() => window.scrollY), "The page did not scroll down").toBeGreaterThan(0);

        for (const item of elements) {
            await expect(item).toBeInViewport();
        }
    });

});
