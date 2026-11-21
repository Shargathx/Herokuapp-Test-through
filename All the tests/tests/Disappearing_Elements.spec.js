import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Disappearing Elements", async ({ page }) => {

        // The page always shows Home, About, Contact Us and Portfolio, while "Gallery" randomly appears and disappears on every load.
        // The test reloads the page until it has seen Gallery both shown and hidden (or gives up after maxReloads), and on EVERY load
        // asserts that the four stable links are present. (With 15 reloads the chance of never seeing both states is about 0.006%)

        // This test has a longer timeout
        // Running this test with multiple workers on a low timeout will most likely make it fail
        test.setTimeout(20000);

        await page.getByRole("link", { name: "Disappearing Elements" }).click();

        const menu = page.locator("#content");
        const stableLinks = ["Home", "About", "Contact Us", "Portfolio"];
        const gallery = menu.getByRole("link", { name: "Gallery", exact: true });

        const maxReloads = 15;
        let seenWithGallery = false;
        let seenWithoutGallery = false;

        for (let attempt = 1; attempt <= maxReloads; attempt++) {
            if (attempt > 1) {
                await page.reload();
            }

            for (const name of stableLinks) {
                await expect(menu.getByRole("link", { name, exact: true }), `"${name}" is missing on load #${attempt}`).toBeVisible();
            }

            // The page is rendered by the server in one go, so once the stable links are visible Gallery's state is final
            if (await gallery.count() > 0) {
                seenWithGallery = true;
                console.log(`Load #${attempt}: Gallery is shown`);
            }
            else {
                seenWithoutGallery = true;
                console.log(`Load #${attempt}: Gallery is hidden`);
            }

            if (seenWithGallery && seenWithoutGallery) {
                break;
            }
        }

        expect(seenWithGallery, `Gallery never appeared in ${maxReloads} loads`).toBe(true);
        expect(seenWithoutGallery, `Gallery never disappeared in ${maxReloads} loads`).toBe(true);
    });

});
