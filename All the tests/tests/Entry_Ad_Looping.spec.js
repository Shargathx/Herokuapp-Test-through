import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Entry Ad Looping", async ({ page }) => {

        // The ad shows up on the first visit. Once it is closed, the server remembers it and the ad does NOT come back on reload,
        // until the "click here" link re-enables it. Every round: ad shows -> close it -> reload, ad stays away -> re-enable it.

        await page.getByRole("link", { name: "Entry Ad" }).click();

        const modal = page.locator("#modal");
        const maxAttempts = 3;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            console.log(`Attempt ${attempt}: waiting for the Ad...`);
            await expect(modal, `The Ad did not show up on attempt ${attempt}`).toBeVisible();   // the ad shows up half a second after the page has loaded

            // Closing tells the server the ad was dismissed; wait for that before reloading, or the reload can race it
            const dismissed = page.waitForResponse(response => response.url().endsWith("/entry_ad") && response.request().method() === "POST");
            await modal.locator(".modal-footer").getByText("Close", { exact: true }).click();
            await dismissed;
            await expect(modal, `The Ad did not close on attempt ${attempt}`).toBeHidden();
            console.log("Ad closed.");

            // After a reload the ad must stay away (it would show up 0.5 s after load, so give it more than that)
            await page.reload();
            await page.waitForTimeout(1500);
            await expect(modal, `The Ad came back after it was closed (attempt ${attempt})`).toBeHidden();

            // Re-enable it. The site's "click here" link is broken: it posts to /entry-ad, which answers 404.
            // The same /entry_ad request that closing sends toggles the ad back on, so the test sends it (with the page's cookies) and reloads.
            const restart = await page.request.post("https://the-internet.herokuapp.com/entry_ad");
            expect(restart.ok(), "Re-enabling the Ad failed").toBeTruthy();
            await page.reload();
        }
        await expect(modal, "The Ad did not show up after re-enabling it").toBeVisible();
        console.log(`The Ad showed up, closed, stayed away and came back on all ${maxAttempts} attempts, closing the test...`);
    });

});
