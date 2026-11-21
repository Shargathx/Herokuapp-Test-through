import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Large & Deep DOM", async ({ page }) => {

        // This test checks a page with a lot of sibling, row and column elements: some specific elements deep in the page have to be visible
        // and the amount of sibling, column and header elements has to be exactly what the page is built from

        await page.getByRole("link", { name: "Large & Deep DOM" }).click();
        await expect(page.locator("#content")).toBeVisible();

        // The deep elements (the sibling id contains a dot, so it is selected by its attribute)
        await expect(page.locator("//h4[text()='No Siblings']")).toBeVisible();
        await expect(page.locator("[id='sibling-46.1']")).toBeVisible();
        await expect(page.locator("#large-table")).toBeVisible();
        await expect(page.locator("#header-40")).toBeVisible();
        await expect(page.locator("//tr[contains(@class, 'row-49')]//td[@class='column-1']")).toBeVisible();

        // The amounts
        const siblingCount = await page.locator("[id^='sibling-']").count();
        const columnCount = await page.locator("[class^='column-']").count();
        const headerCount = await page.locator("[id^='header-']").count();
        console.log(`Siblings: ${siblingCount}, columns: ${columnCount}, headers: ${headerCount}, total: ${siblingCount + columnCount + headerCount}`);

        expect(siblingCount, "Number of sibling elements").toBe(150);
        expect(columnCount, "Number of column elements").toBe(2550);
        expect(headerCount, "Number of header elements").toBe(50);
        expect(siblingCount + columnCount + headerCount, "Total number of elements").toBe(2750);
    });

});
