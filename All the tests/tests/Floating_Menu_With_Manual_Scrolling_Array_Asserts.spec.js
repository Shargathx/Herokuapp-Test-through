import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Floating Menu (With Manual Scrolling + Array Asserts)", async ({ page }) => {
        test.setTimeout(15000);
        // This test scrolls down with the mouse wheel in several steps and asserts after every step that the page has really moved
        // and that all the elements of the floating menu are still on the screen

        await page.getByRole("link", { name: "Floating Menu" }).click();

        const elements = [
            page.locator("//a[@href='#home']"),
            page.locator("//a[@href='#news']"),
            page.locator("//a[@href='#contact']"),
            page.locator("//a[@href='#about']"),
        ];

        const getScrollY = () => page.evaluate(() => window.scrollY);
        let previousScrollY = await getScrollY();

        const scrollSteps = [1000, 1000, 3000, 3000];
        for (const [index, distance] of scrollSteps.entries()) {
            // The page is allowed to stop moving once it has reached the bottom, but the first step has to move it.
            // (When the computer is busy a single wheel event is sometimes lost, so the first scroll is repeated until the page has moved.)
            if (index === 0) {
                await expect.poll(async () => {
                    await page.mouse.wheel(0, distance);
                    return getScrollY();
                }, { message: "The page did not scroll down", intervals: [500, 1000] }).toBeGreaterThan(previousScrollY);
            }
            else {
                await page.mouse.wheel(0, distance);
            }
            previousScrollY = await getScrollY();

            for (const item of elements) {
                await expect(item, `Menu item ${await item.textContent()} is not on the screen after scroll ${index + 1}`).toBeInViewport();
            }
            console.log(`Scroll ${index + 1}: page at ${previousScrollY}px, all menu items are on the screen`);
        }
    });

});
