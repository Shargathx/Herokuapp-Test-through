import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Add/Remove Elements", async ({ page }) => {

        // Test adds some elements and deletes some elements after, asserting the number of Delete buttons after every step

        await page.getByRole('link', { name: 'Add/Remove Elements' }).click();

        const addButton = page.getByRole('button', { name: 'Add Element' });
        const deleteButtons = page.getByRole('button', { name: 'Delete' });

        await expect(deleteButtons).toHaveCount(0);

        await addButton.click();
        await addButton.click();
        await expect(deleteButtons).toHaveCount(2);

        await deleteButtons.nth(0).click();
        await expect(deleteButtons).toHaveCount(1);

        await addButton.click();
        await expect(deleteButtons).toHaveCount(2);

        await deleteButtons.nth(1).click();
        await expect(deleteButtons).toHaveCount(1);

        await addButton.click();
        await addButton.click();
        await expect(deleteButtons).toHaveCount(3);

        await deleteButtons.nth(2).click();
        await expect(deleteButtons).toHaveCount(2);

    });

});
