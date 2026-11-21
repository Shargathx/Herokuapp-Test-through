import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Keyboard presses", async ({ page }) => {
        test.setTimeout(15000);

        // This test presses some single keys, then types a sentence into the input box and finally presses Enter.
        // The page shows the NAME of the pressed key in capital letters ("You entered: A", "You entered: SPACE" etc.),
        // so every key press is asserted against the exact text the page is supposed to show.

        await page.getByRole("link", { name: "Key Presses" }).click();
        const target = page.locator("#target");
        const result = page.locator("#result");
        await expect(target).toBeVisible();
        await expect(result).toHaveText("");

        // ---------- Part 1: single keys (pressed on the page, before the input box is focused) ----------

        const keys = [
            { key: "a", expected: "A" },
            { key: "A", expected: "A" },
            { key: "1", expected: "1" },
            { key: "F1", expected: "F1" },
            { key: "Alt", expected: "ALT" },
            { key: "Tab", expected: "TAB" },
            { key: "Shift", expected: "SHIFT" },
        ];

        for (const { key, expected } of keys) {
            await page.keyboard.press(key);
            await expect(result, `Wrong result after pressing ${key}`).toHaveText(`You entered: ${expected}`);
        }

        // ---------- Part 2: typing a sentence into the input box ----------

        await target.click();
        const textToType = "Filling this with random words";

        for (const char of textToType) {
            await page.keyboard.press(char);
            const expected = char === " " ? "SPACE" : char.toUpperCase();
            await expect(result, `Wrong result after pressing "${char}"`).toHaveText(`You entered: ${expected}`);
        }
        await expect(target).toHaveValue(textToType);

        // ---------- Part 3: Enter ----------

        // Pressing Enter while INSIDE the #target box submits its form, which reloads the page and clears the #result
        await Promise.all([
            page.waitForURL(/\/key_presses\?$/),
            target.press("Enter"),
        ]);
        await expect(result).toHaveText("");
        await expect(target).toHaveValue("");

        // Pressing Enter while OUTSIDE the #target box just shows the normal "You entered: ENTER" message
        await page.keyboard.press("Enter");
        await expect(result).toHaveText("You entered: ENTER");
    });

});
