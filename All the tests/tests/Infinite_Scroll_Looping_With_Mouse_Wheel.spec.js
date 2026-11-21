import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Infinite Scroll (Looping With Mouse Wheel)", async ({ page }) => {
        test.setTimeout(25000);

        // Test scrolls down using mouse.wheel() and asserts that every scroll loads new content (the page is "infinite",
        // so the footer keeps being pushed further down and the page keeps growing)

        await page.getByRole("link", { name: "Infinite Scroll" }).click();
        await expect(page.getByRole("heading", { name: "Infinite Scroll" })).toBeVisible();

        await page.getByRole("heading", { name: "Infinite Scroll" }).hover();   // the mouse needs to be over the page for the wheel to scroll it

        const loadedBlocks = page.locator(".jscroll-added");   // jscroll adds one of these every time a new chunk is loaded
        let previousCount = await loadedBlocks.count();
        let previousHeight = await page.evaluate(() => document.body.scrollHeight);

        for (let round = 1; round <= 3; round++) {
            console.log(`Scroll ${round}: ${previousCount} content blocks loaded so far, scrolling down...`);

            // A scroll that happens while jscroll is still loading the previous chunk is ignored, so the scroll is repeated until new content shows up
            await expect.poll(async () => {
                await page.mouse.wheel(0, 5000);
                return loadedBlocks.count();
            }, { message: `No new content loaded after scroll ${round}`, intervals: [500, 1000] }).toBeGreaterThan(previousCount);
            previousCount = await loadedBlocks.count();

            // The new block is added first and its text arrives a moment later, so the page height is polled too
            await expect.poll(() => page.evaluate(() => document.body.scrollHeight), { message: `Page did not grow after scroll ${round}` }).toBeGreaterThan(previousHeight);
            previousHeight = await page.evaluate(() => document.body.scrollHeight);
        }
        console.log(`Page kept loading new content on every scroll (${previousCount} blocks in total), exiting test...`);
    });

});
