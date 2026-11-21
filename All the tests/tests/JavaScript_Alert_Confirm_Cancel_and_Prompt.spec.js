import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("JavaScript Alert, Confirm/Cancel and Prompt", async ({ page }) => {
        test.setTimeout(15000);

        // This test runs through all the js element buttons (Alert, Confirm, Prompt), answers each dialog in different ways
        // and asserts both the dialog itself (type + message) and the result text the page shows afterwards

        await page.getByRole("link", { name: "JavaScript Alerts" }).click();
        await expect(page.locator("//div[@class='example']")).toBeVisible();

        const jsAlert = page.getByRole("button", { name: "Click for JS Alert" });
        const jsConfirm = page.getByRole("button", { name: "Click for JS Confirm" });
        const jsPrompt = page.getByRole("button", { name: "Click for JS Prompt" });
        const result = page.locator("#result");

        await expect(jsAlert).toBeVisible();
        await expect(jsConfirm).toBeVisible();
        await expect(jsPrompt).toBeVisible();
        await expect(result).toHaveText("");

        // Clicks the button, answers the dialog that opens ("accept" or "dismiss", with promptText for prompts) and returns what the dialog looked like.
        // The answer has to be registered BEFORE the click, because the page is frozen while a dialog is open.
        async function clickAndAnswer(button, action, promptText) {
            let dialogInfo = null;
            page.once("dialog", async (dialog) => {
                dialogInfo = { type: dialog.type(), message: dialog.message() };
                if (action === "accept") {
                    await dialog.accept(promptText);
                } else {
                    await dialog.dismiss();
                }
            });
            await button.click();
            expect(dialogInfo, "No dialog opened after the click").not.toBeNull();
            return dialogInfo;
        }


        // ---------- JS Alert ----------

        let dialog = await clickAndAnswer(jsAlert, "accept");
        expect(dialog).toEqual({ type: "alert", message: "I am a JS Alert" });
        await expect(result).toHaveText("You successfully clicked an alert");
        console.log("jsAlert is working, moving on...");


        // ---------- JS Confirm: OK, then Cancel ----------

        dialog = await clickAndAnswer(jsConfirm, "accept");
        expect(dialog).toEqual({ type: "confirm", message: "I am a JS Confirm" });
        await expect(result).toHaveText("You clicked: Ok");

        dialog = await clickAndAnswer(jsConfirm, "dismiss");
        expect(dialog).toEqual({ type: "confirm", message: "I am a JS Confirm" });
        await expect(result).toHaveText("You clicked: Cancel");
        console.log("jsConfirm is working (OK and Cancel), moving on...");


        // ---------- JS Prompt: typed text, then Cancel ----------

        dialog = await clickAndAnswer(jsPrompt, "accept", "This is a little test");
        expect(dialog).toEqual({ type: "prompt", message: "I am a JS prompt" });
        await expect(result).toHaveText("You entered: This is a little test");

        dialog = await clickAndAnswer(jsPrompt, "dismiss");
        expect(dialog).toEqual({ type: "prompt", message: "I am a JS prompt" });
        await expect(result).toHaveText("You entered: null");
        console.log("jsPrompt is working (text and Cancel), exiting test...");
    });

});
