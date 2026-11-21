import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Dropdown List", async ({ page }) => {
        // This test naviagates to Dropdown List, asserts the default field to have some text, then selects and asserts two different options

        await page.getByRole("link", { name: "Dropdown", exact: true }).click();   // exact, because the site also has "Custom Dropdown" and "Multiple Select Dropdown" links

        const dropdown = page.locator("#dropdown");
        const selectedOption = dropdown.locator("option:checked");

        // The starting state: the (disabled) placeholder is selected and the dropdown has exactly three options
        await expect(dropdown.locator("option")).toHaveText(["Please select an option", "Option 1", "Option 2"]);
        await expect(selectedOption).toHaveText("Please select an option");
        await expect(dropdown.locator("option").first()).toBeDisabled();

        await dropdown.selectOption("1");
        await expect(dropdown).toHaveValue("1");
        await expect(selectedOption).toHaveText("Option 1");

        await dropdown.selectOption("2");
        await expect(dropdown).toHaveValue("2");
        await expect(selectedOption).toHaveText("Option 2");

        // Selecting by the visible text works as well
        await dropdown.selectOption({ label: "Option 1" });
        await expect(dropdown).toHaveValue("1");
    });

});
