import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Entry Ad Looping", async ({ page }) => {
        test.setTimeout(15000);

        // The ad is shown on EVERY visit of the page (it comes back even after it has been closed once).
        // The test opens the page, closes the ad and reloads, and asserts the ad on every round.

        await page.getByRole("link", { name: "Entry Ad" }).click();

        const modal = page.locator("#modal");
        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            console.log(`Attempt ${attempt}: waiting for the Ad...`);
            await expect(modal, `The Ad did not show up on attempt ${attempt}`).toBeVisible();   // the ad shows up half a second after the page has loaded

            await modal.locator(".modal-footer").getByText("Close", { exact: true }).click();
            await expect(modal, `The Ad did not close on attempt ${attempt}`).toBeHidden();
            console.log("Ad closed.");

            if (attempt < maxAttempts) {
                await page.reload();
            }
        }
        console.log(`The Ad showed up and was closed on all ${maxAttempts} attempts, closing the test...`);
    });

});
