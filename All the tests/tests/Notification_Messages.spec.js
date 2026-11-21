import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Notification Messages", async ({ page }) => {
        test.setTimeout(30000);

        // This test navigates to the Notifications page and clicks "Click here" to load a new message.
        // The message is random: it is either "Action successful" or "Action unsuccesful, please try again" (the typo is the site's own).
        // The test asserts that EVERY click shows one of these two messages and keeps clicking until it has seen both of them
        // (or gives up after maxClicks; the chance of seeing only one message in 20 clicks is about 0.0002%).
        // Finally it closes a message with the "x" button.

        await page.getByRole("link", { name: "Notification Messages" }).click();
        await expect(page.getByRole("heading", { name: "Notification Message" })).toBeVisible();
        await expect(page.locator("#content")).toBeVisible();

        const clickHere = page.getByRole("link", { name: "Click here" });
        const flash = page.locator("#flash");
        const knownMessages = ["Action successful", "Action unsuccesful, please try again"];

        const maxClicks = 20;
        const seenMessages = new Set();

        for (let click = 1; click <= maxClicks && seenMessages.size < knownMessages.length; click++) {
            await clickHere.click();
            await expect(flash, `No message shown after click #${click}`).toBeVisible();

            const message = (await flash.innerText()).replace("×", "").trim();   // the "x" close button is part of the flash text
            console.log(`Click #${click}: "${message}"`);

            expect(knownMessages, `Unexpected message after click #${click}: "${message}"`).toContain(message);
            seenMessages.add(message);
        }

        expect([...seenMessages].sort(), `Not every message was seen in ${maxClicks} clicks`).toEqual([...knownMessages].sort());

        // The message can be closed
        await flash.getByLabel("close").click();
        await expect(flash).toBeHidden();
    });

});
