import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Geolocation", async ({ page, context }) => {
        test.setTimeout(20000);

        // An automated browser can't get a real location, so the test gives the browser a fake one and asserts that the page shows exactly that.
        // (The old version also opened Google Maps and clicked through its cookie consent screen. That is a third-party page that can change
        // at any time and is not what this page does, so the test only checks that the "See it on Google" link points to the fake location.)

        const latitude = 54.468635;
        const longitude = -2.182221;

        await context.grantPermissions(["geolocation"]);
        await context.setGeolocation({ latitude, longitude });

        await page.getByRole("link", { name: "Geolocation" }).click();
        await expect(page.locator("#content")).toBeVisible();
        await expect(page.locator("#lat-value")).toBeHidden();   // nothing is shown before the button is pressed

        await page.getByRole("button", { name: "Where am I?" }).click();

        await expect(page.locator("#lat-value")).toHaveText(String(latitude));
        await expect(page.locator("#long-value")).toHaveText(String(longitude));
        console.log(`Fake latitude is ${latitude}, fake longitude is ${longitude}`);

        const mapLink = page.locator("#map-link a");
        await expect(mapLink).toHaveText("See it on Google");
        await expect(mapLink).toHaveAttribute("href", `http://maps.google.com/?q=${latitude},${longitude}`);
    });

});
