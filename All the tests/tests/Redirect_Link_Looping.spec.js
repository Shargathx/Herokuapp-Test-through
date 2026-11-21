import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Redirect Link (Looping)", async ({ page }) => {
        test.setTimeout(20000);   // visits 4 pages in a row (and the site is sometimes slow), so the default 8 seconds is too tight

        // This test goes through the redirect to the Status Codes page and then opens each status code page in a loop.
        // For every one of them it asserts the real HTTP status of the response, the URL and the text of the page.

        await page.getByRole("link", { name: "Redirect Link" }).click();
        await page.getByRole("link", { name: "here" }).click();
        await expect(page).toHaveURL(/\/status_codes$/);

        const statusCodes = ["200", "301", "404", "500"];

        for (const code of statusCodes) {
            await expect(page.locator(`//a[@href='status_codes/${code}']`), `Link for status code ${code}`).toBeVisible();
        }

        for (const code of statusCodes) {
            const [response] = await Promise.all([
                page.waitForResponse(res => res.url().endsWith(`/status_codes/${code}`)),
                page.locator(`//a[@href='status_codes/${code}']`).click(),
            ]);

            expect(response.status(), `HTTP status of the ${code} page`).toBe(Number(code));
            await expect(page).toHaveURL(new RegExp(`/status_codes/${code}$`));
            await expect(page.locator("#content")).toContainText(`This page returned a ${code} status code.`);
            console.log(`Response code ${code} checks out, going back to the list...`);

            await page.getByRole("link", { name: "here" }).click();
            await expect(page).toHaveURL(/\/status_codes$/);
        }
        console.log("All response codes are working, exiting test!");
    });

});
