import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Broken Images - Response Code", async ({ page }) => {
        test.setTimeout(15000);

        // Test scans the three images inside #content (the GitHub ribbon is outside of it, so it is skipped automatically)
        // and checks that each one returns exactly the status code it is supposed to: two broken images (404) and one working image (200)

        await page.getByRole("link", { name: "Broken Images" }).click();

        const images = page.locator("#content img");
        await expect(images).toHaveCount(3);

        const expectedStatuses = {
            "asdf.jpg": 404,
            "hjkl.jpg": 404,
            "avatar-blank.jpg": 200,
        };

        for (let i = 0; i < 3; i++) {
            const src = await images.nth(i).evaluate(el => el.src);   // el.src is always the full URL
            const fileName = src.split("/").pop();

            const response = await page.request.get(src);
            console.log(`Image ${fileName} returned status ${response.status()}`);

            expect(Object.keys(expectedStatuses), `Unexpected image on the page: ${src}`).toContain(fileName);
            expect(response.status(), `Wrong status for ${fileName}`).toBe(expectedStatuses[fileName]);
        }

    });

});
