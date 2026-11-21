import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("JQuery UI Menus", async ({ page }) => {
        test.setTimeout(15000);

        // The test runs through some menu items, downloads a .pdf file and navigates back to the main menu, asserting visibility and functionality along the way

        await page.getByRole("link", { name: "JQuery UI Menus" }).click();
        await expect(page.locator("#content")).toBeVisible();
        await expect(page.locator("#menu")).toBeVisible();

        // The "Disabled" item is marked as disabled and its submenu never opens
        const disabledItem = page.locator("#menu > li").filter({ hasText: "Disabled" }).first();
        await expect(disabledItem).toHaveAttribute("aria-disabled", "true");
        await expect(disabledItem).toHaveClass(/ui-state-disabled/);
        await disabledItem.hover();
        await expect(page.getByText("Should not see this")).toBeHidden();
        console.log("The Disabled item is disabled and its submenu stays closed");

        // Enabled -> Downloads -> PDF opens one submenu after the other
        const enabledButton = page.locator("xpath=//a[text()='Enabled']");
        const downloadsOption = page.locator("xpath=//a[text()='Downloads']");
        const downloadPDF = page.locator("xpath=//a[text()='PDF']");

        await expect(downloadsOption).toBeHidden();
        await enabledButton.hover();
        await expect(downloadsOption).toBeVisible();
        await downloadsOption.hover();
        await expect(downloadPDF).toBeVisible();

        const downloadPromise = page.waitForEvent("download");
        await downloadPDF.click();
        const download = await downloadPromise;
        console.log(`Download started: ${download.suggestedFilename()} at ${download.url()}`);
        expect(download.suggestedFilename()).toBe("menu.pdf");
        expect(await download.failure(), "The download failed").toBeNull();

        // Back to the main JQuery UI page through the menu
        await expect(downloadPDF).toBeHidden();   // choosing an item closes the whole menu; wait for that, otherwise the open submenu covers the next item
        await enabledButton.hover();
        const backButton = page.locator("xpath=//a[text()='Back to JQuery UI']");
        await expect(backButton).toBeVisible();
        await backButton.click();
        await expect(page).toHaveURL(/\/jqueryui$/);

        const jQueryUI = page.locator("xpath=//a[text()='JQuery UI']");
        const jQueryMenu = page.locator("xpath=//a[text()='Menu']");
        await expect(jQueryUI).toBeVisible();
        await expect(jQueryMenu).toBeVisible();

        await jQueryMenu.click();
        await expect(page).toHaveURL(/\/jqueryui\/menu$/);
        await expect(page.locator("//div[@class='example']")).toBeVisible();
        await expect(page.locator("#menu")).toBeVisible();
        console.log("Back on the menu page, exiting test...");
    });

});
