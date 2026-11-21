import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Broken Images - Attribute Check", async ({ page }) => {

        // Test verifies that every image on the page has a non-empty alt attribute
        // KNOWN SITE DEFECT: the three images in #content have no alt attribute at all, so this check is marked test.fail().
        // The test is reported as "passed" while the defect exists, and starts FAILING the day the site adds the alt texts
        // (at which point delete the test.fail() line).

        test.fail();

        await page.getByRole("link", { name: "Broken Images" }).click();
        await expect(page.locator('#content img')).toHaveCount(3);   // makes sure the page has loaded before the check

        for (const img of await page.locator('img').all()) {
            const altText = await img.getAttribute('alt');   // null when the attribute is missing
            const src = await img.getAttribute('src');
            expect(altText?.trim(), `Image ${src} has no alt text`).toBeTruthy();
        }
    });

});
