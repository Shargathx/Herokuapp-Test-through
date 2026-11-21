import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Drag and Drop", async ({ page }) => {

        // Test navigates to Drag and Drop link, drags box A onto box B and asserts that they swapped places (column A became column B),
        // then drags them back and asserts that the original order is restored.
        // The boxes don't have any size or position values to compare, so their headers ("A" / "B") are what tells them apart.

        await page.getByRole("link", { name: "Drag and Drop" }).click();

        const columnA = page.locator("#column-a");
        const columnB = page.locator("#column-b");

        await expect(columnA.locator("header")).toHaveText("A");
        await expect(columnB.locator("header")).toHaveText("B");

        await columnA.dragTo(columnB);
        await expect(columnA.locator("header")).toHaveText("B");
        await expect(columnB.locator("header")).toHaveText("A");

        await columnA.dragTo(columnB);
        await expect(columnA.locator("header")).toHaveText("A");
        await expect(columnB.locator("header")).toHaveText("B");
    });

});
