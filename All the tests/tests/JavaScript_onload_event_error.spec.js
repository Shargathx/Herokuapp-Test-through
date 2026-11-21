import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("JavaScript onload event error", async ({ page }) => {

        // This test opens a page whose onload script crashes, and asserts that the JavaScript error really happens (and which one),
        // that the page itself was delivered successfully (status 200) and that its text is shown

        const [pageError, response] = await Promise.all([
            page.waitForEvent("pageerror"),                                                      // an uncaught JavaScript error on the page
            page.waitForResponse(res => res.url().endsWith("/javascript_error")),                // the answer of the page itself (not its images, css etc.)
            page.getByRole("link", { name: "JavaScript onload event error" }).click(),
        ]);

        console.log("JavaScript error on the page:", pageError.message);
        console.log("Response status:", response.status());

        expect(response.status(), "The page itself should load fine").toBe(200);
        expect(pageError.message, "Not the expected JavaScript error").toContain("propertyThatDoesNotExist");   // from document.propertyThatDoesNotExist.xyz

        await expect(page.getByText("This page has a JavaScript error in the onload event.")).toBeVisible();
    });

});
