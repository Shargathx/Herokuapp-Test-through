import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("File Upload (With inputFiles)", async ({ page }) => {
        // This test naviagates to File Upload page and then uploads a file (empty_txt_file_for_uploading.txt) using the inputFiles method
        // (the file is looked up relative to the project folder, where the tests are started from)

        const fileName = "empty_txt_file_for_uploading.txt";

        await page.getByRole("link", { name: "File Upload" }).click();
        await page.setInputFiles("#file-upload", fileName);
        await page.locator("#file-submit").click();

        await expect(page.getByRole("heading", { name: "File Uploaded!" })).toBeVisible();
        await expect(page.locator("#uploaded-files")).toHaveText(fileName);
        console.log(`Uploaded file (${fileName}) successfully!`);
    });

});
