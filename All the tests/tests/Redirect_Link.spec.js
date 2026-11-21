import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Redirect Link", async ({ page }) => {
        test.setTimeout(20000);   // (the site is sometimes slow, so the default 8 seconds is too tight)

        // This test clicks the "here" link on the Redirection page and asserts the redirect itself:
        // the first answer is a 302 that points to the Status Codes page, and that is where the browser ends up.
        // (The old version of this test was an unrolled copy of "Redirect Link (Looping)", which already goes through the status code pages.)

        await page.getByRole("link", { name: "Redirect Link" }).click();
        await expect(page.getByRole("heading", { name: "Redirection" })).toBeVisible();

        const [redirectResponse] = await Promise.all([
            page.waitForResponse(res => res.url().endsWith("/redirect")),
            page.getByRole("link", { name: "here" }).click(),
        ]);

        expect(redirectResponse.status(), "The redirect link should answer with a 302").toBe(302);
        expect(redirectResponse.headers()["location"]).toMatch(/\/status_codes$/);

        await expect(page).toHaveURL(/\/status_codes$/);
        await expect(page.getByRole("heading", { name: "Status Codes" })).toBeVisible();

        for (const code of ["200", "301", "404", "500"]) {
            await expect(page.locator(`//a[@href='status_codes/${code}']`), `Link for status code ${code}`).toBeVisible();
        }
        console.log("Redirected to the Status Codes page and all the status code links are there, exiting test!");
    });

});
