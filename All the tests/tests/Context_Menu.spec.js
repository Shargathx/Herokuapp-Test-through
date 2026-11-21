import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Context Menu", async ({ page }) => {

        // Test navigates to Context Menu, right-clicks the box and accepts the alert that the page opens, asserting the alert itself

        await page.getByRole("link", { name: "Context Menu" }).click();
        await expect(page.locator("#hot-spot")).toBeVisible();

        let dialogInfo = null;
        page.once("dialog", async (dialog) => {
            dialogInfo = { type: dialog.type(), message: dialog.message() };
            await dialog.accept();
        });

        await page.locator("#hot-spot").click({ button: "right" });

        expect(dialogInfo, "No alert opened after the right click").not.toBeNull();
        expect(dialogInfo).toEqual({ type: "alert", message: "You selected a context menu" });
    });

});
