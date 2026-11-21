import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Shadow DOM", async ({ page }) => {

        // This test reads the texts of two <my-paragraph> elements that are built with a shadow root. Playwright's locators see through
        // (open) shadow roots, so no manual shadowRoot / evaluateHandle code is needed.
        // The first element is filled with a <span>, the second one with a list; the shadow root itself holds a styled <p> with a slot.

        await page.getByRole("link", { name: "Shadow DOM", exact: true }).click();   // exact, because the site also has an "Advanced Shadow DOM" link
        await expect(page.locator("#content")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Simple template" })).toBeVisible();

        const paragraphs = page.locator("my-paragraph");
        await expect(paragraphs).toHaveCount(2);

        // First paragraph: the slotted <span>
        await expect(paragraphs.nth(0).locator("span")).toHaveText("Let's have some different text!");

        // Second paragraph: the slotted list
        await expect(paragraphs.nth(1).locator("li")).toHaveText(["Let's have some different text!", "In a list!"]);

        // Both texts are really shown on the page. The slot's default text "My default text" is still in the DOM, but it is never shown
        // because the slots are filled with the texts above.
        await expect(page.getByText("Let's have some different text!")).toHaveCount(2);
        for (const defaultText of await page.getByText("My default text").all()) {
            await expect(defaultText).toBeHidden();
        }

        // Inside of the shadow root: the styled paragraph of the template
        const shadowParagraph = paragraphs.nth(0).locator("p");
        await expect(shadowParagraph).toBeVisible();
        await expect(shadowParagraph).toHaveCSS("background-color", "rgb(102, 102, 102)");
        await expect(shadowParagraph).toHaveCSS("color", "rgb(255, 255, 255)");
        console.log("All shadow DOM texts and styles found, exiting test...");
    });

});
