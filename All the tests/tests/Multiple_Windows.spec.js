import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Multiple Windows", async ({ page }) => {

        // This test opens a link in a new window (tab), asserts the new window, switches between the two windows and closes the new one again

        await page.getByRole("link", { name: "Multiple Windows" }).click();
        await expect(page.getByRole("heading", { name: "Opening a new window" })).toBeVisible();

        const clickHere = page.getByRole("link", { name: "Click Here" });
        await expect(clickHere).toBeVisible();

        const [newTab] = await Promise.all([
            page.waitForEvent("popup"),
            clickHere.click(),
        ]);
        await newTab.waitForLoadState();

        // The new window shows the "New Window" page and the old one is still where it was
        await expect(newTab).toHaveURL(/\/windows\/new$/);
        await expect(newTab.getByRole("heading", { name: "New Window" })).toBeVisible();
        await expect(page).toHaveURL(/\/windows$/);
        await expect(page.getByRole("heading", { name: "Opening a new window" })).toBeVisible();

        const openTabs = page.context().pages();
        console.log(`There are ${openTabs.length} open tabs`);
        expect(openTabs).toHaveLength(2);

        // Switching between the tabs
        await page.bringToFront();
        await expect(page.getByRole("heading", { name: "Opening a new window" })).toBeVisible();
        await newTab.bringToFront();
        await expect(newTab.getByRole("heading", { name: "New Window" })).toBeVisible();

        // Closing the new window leaves only the original one
        await newTab.close();
        expect(page.context().pages()).toHaveLength(1);
        await expect(page.getByRole("heading", { name: "Opening a new window" })).toBeVisible();
        console.log("The new window is closed, exiting test...");
    });

});
