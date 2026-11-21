import { test, expect } from '@playwright/test';
import fs from 'fs';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("File Download", async ({ page }) => {
        // This test naviagates to File Download page and then downloads and also deletes a file
        // The test site is constantly changing its names and files --> to prevent a failed test, the test will download the first .txt file it finds

        await page.getByRole("link", { name: /^File Download$/ }).click();

        const txtLink = page.locator("//a[contains(@href, '.txt')]").first();
        const linkName = (await txtLink.textContent()).trim();

        const downloadPromise = page.waitForEvent("download");
        await txtLink.click();

        const download = await downloadPromise;
        const fileName = download.suggestedFilename();
        console.log("Temporary file name: ", fileName);

        expect(fileName, "The downloaded file has the wrong name").toBe(linkName);
        expect(await download.failure(), "The download failed").toBeNull();

        const filePath = await download.path();
        console.log("Temporary file path: ", filePath);
        expect(fs.existsSync(filePath), "The downloaded file is missing").toBe(true);

        await download.delete();
        expect(fs.existsSync(filePath), "The downloaded file was not deleted").toBe(false);
        console.log(`Downloaded file (${fileName}) deleted successfully!`);
    });

});
