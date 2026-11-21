import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Hovers", async ({ page }) => {

        // This test will hover over each of the three avatars, asserts the name that appears, clicks "View profile" to see the profile
        // (the profile pages don't exist, so the site answers with "Not Found"), navigates back and repeats it for the next avatar

        test.setTimeout(15000);

        await page.getByRole("link", { name: "Hovers" }).click();
        await expect(page.locator("#content")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Hovers" })).toBeVisible();

        const figures = page.locator(".figure");
        await expect(figures).toHaveCount(3);

        for (let i = 0; i < 3; i++) {
            const userNumber = i + 1;
            const figure = figures.nth(i);
            const name = figure.locator("h5");
            const profileLink = figure.getByRole("link", { name: "View profile" });

            await expect(figure.locator("img[alt='User Avatar']")).toBeVisible();
            await expect(name, `The name of user${userNumber} should be hidden until the mouse is over the avatar`).toBeHidden();

            await figure.hover();
            console.log(`Checking profile name of user${userNumber}...`);
            await expect(name).toBeVisible();
            await expect(name).toHaveText(`name: user${userNumber}`);
            await expect(profileLink).toHaveAttribute("href", `/users/${userNumber}`);

            await profileLink.click();
            await expect(page).toHaveURL(new RegExp(`/users/${userNumber}$`));
            await expect(page.getByRole("heading", { name: "Not Found" })).toBeVisible();
            console.log(`Profile page of user${userNumber} shows "Not Found" as expected, going back....`);

            await page.goBack();
            await expect(figures).toHaveCount(3);
        }
        console.log("All three profiles checked, exiting test...");
    });

});
