import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Forgot Password", async ({ page }) => {
        // Test for navigating to the "Forgot Password" page, submitting an email address, and verifying the response
        // In a more robust test scenario, we would open the email inbox (e.g., Gmail), check for the reset link, and verify the link.
        // The site only shows a confirmation page (it doesn't really send anything), so that is what the test asserts.

        await page.getByRole("link", { name: "Forgot Password" }).click();
        await expect(page.getByRole("heading", { name: "Forgot Password" })).toBeVisible();

        await page.locator("#email").fill("TestingUser@gmail.com");
        await page.locator("#form_submit").click();

        await expect(page).toHaveURL(/\/email_sent$/);
        await expect(page.locator("#content")).toContainText("Your e-mail's been sent!");
        console.log("Password reset request submitted and the confirmation message is shown");
    });

});
