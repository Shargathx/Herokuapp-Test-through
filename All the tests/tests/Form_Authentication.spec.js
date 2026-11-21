import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Form Authentication", async ({ page }) => {

        // Test logs in with a valid user, logs out again, and then tries to log in with a wrong password and a wrong username

        test.setTimeout(20000);   // four logins in a row, so the default 8 seconds is too tight when the site or computer is busy

        const username = "tomsmith";
        const password = "SuperSecretPassword!";

        await page.getByRole("link", { name: "Form Authentication" }).click();
        await expect(page.getByRole("heading", { name: "Login Page" })).toBeVisible();

        const flash = page.locator("#flash");
        const loginButton = page.locator("//button[@class='radius' and @type='submit']");

        // Valid login
        await page.locator("#username").fill(username);
        await page.locator("#password").fill(password);
        await loginButton.click();

        await expect(page).toHaveURL(/\/secure$/);
        await expect(flash).toContainText("You logged into a secure area!");

        // Logout
        await page.locator("//a[@class='button secondary radius' and @href='/logout']").click();
        await expect(page).toHaveURL(/\/login$/);
        await expect(flash).toContainText("You logged out of the secure area!");
        await expect(page.getByRole("heading", { name: "Login Page" })).toBeVisible();

        // Wrong password
        await page.locator("#username").fill(username);
        await page.locator("#password").fill("WrongPassword!");
        await loginButton.click();
        await expect(page).toHaveURL(/\/login$/);
        await expect(flash).toContainText("Your password is invalid!");

        // Wrong username
        await page.locator("#username").fill("nobody");
        await page.locator("#password").fill(password);
        await loginButton.click();
        await expect(page).toHaveURL(/\/login$/);
        await expect(flash).toContainText("Your username is invalid!");
    });

});
