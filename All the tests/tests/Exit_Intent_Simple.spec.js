import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Exit Intent Simple", async ({ page }) => {
        // This test naviagates to Exit Intent page, a popup will appear once I try to leave the site.

        await page.getByRole("link", { name: "Exit Intent" }).click();

        const modal = page.locator("#ouibounce-modal");
        const closeButton = modal.getByText("Close", { exact: true });
        const { width } = page.viewportSize();

        await expect(modal).toBeHidden();   // nothing is shown before the mouse leaves the page

        // Moves the mouse into the page and then out through the top edge. The page needs a moment to start listening for this,
        // so the move is repeated until the popup shows up.
        await expect(async () => {
            await page.mouse.move(width / 2, 300);
            await page.mouse.move(width / 2, -50);
            await expect(modal).toBeVisible({ timeout: 1000 });
        }).toPass({ timeout: 6000 });
        console.log("The Exit Intent popup is visible");

        await closeButton.click();
        await expect(modal).toBeHidden();
        console.log("Closed the Exit Intent, the popup is no longer visible, exiting test...");
    });

});
