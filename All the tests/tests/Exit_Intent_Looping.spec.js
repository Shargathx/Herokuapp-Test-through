import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Exit Intent Looping", async ({ page }) => {
        test.setTimeout(20000);

        // The Exit Intent popup is shown on EVERY visit of the page (it comes back even after it has been closed once).
        // The test triggers the popup, closes it and reloads, and asserts the popup on every round.

        await page.getByRole("link", { name: "Exit Intent" }).click();

        const modal = page.locator("#ouibounce-modal");
        const { width } = page.viewportSize();
        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            console.log(`Attempt ${attempt}: moving the mouse out of the page...`);

            // The page needs a moment to start listening for the mouse leaving, so the move is repeated until the popup shows up
            await expect(async () => {
                await page.mouse.move(width / 2, 300);
                await page.mouse.move(width / 2, -50);
                await expect(modal).toBeVisible({ timeout: 1000 });
            }, `The Exit Intent popup did not show up on attempt ${attempt}`).toPass({ timeout: 6000 });

            await modal.getByText("Close", { exact: true }).click();
            await expect(modal, `The Exit Intent popup did not close on attempt ${attempt}`).toBeHidden();
            console.log("Exit Intent window closed.");

            if (attempt < maxAttempts) {
                await page.reload();
            }
        }
        console.log(`The Exit Intent popup showed up and was closed on all ${maxAttempts} attempts, closing the test...`);
    });

});
