import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (without beforeEach)", () => {
    test('Basic Auth', async ({ browser, request }) => {

        // Test goes through basic authentication (the username and password popup of the browser):
        // without credentials the page answers with 401 (not authorized), with the right ones it opens.

        const url = "https://the-internet.herokuapp.com/basic_auth";

        // Without credentials
        const unauthorized = await request.get(url);
        expect(unauthorized.status(), "Without credentials the page should be blocked").toBe(401);

        // With wrong credentials
        const wrongCredentials = await request.get(url, { headers: { Authorization: "Basic " + Buffer.from("admin:wrong").toString("base64") } });
        expect(wrongCredentials.status(), "With a wrong password the page should be blocked").toBe(401);

        // With the right credentials, through the home page link
        const context = await browser.newContext({
            httpCredentials: {
                username: 'admin',
                password: 'admin'
            }
        });

        try {
            const page = await context.newPage();
            await page.goto("https://the-internet.herokuapp.com");
            await page.getByRole("link", { name: "Basic Auth", exact: true }).click();

            await expect(page).toHaveURL(/\/basic_auth$/);
            await expect(page.getByRole("heading", { name: "Basic Auth" })).toBeVisible();
            await expect(page.locator('body')).toContainText('Congratulations! You must have the proper credentials.');
        }
        finally {
            await context.close();   // the context is created by hand, so it has to be closed by hand too
        }
    });

});
