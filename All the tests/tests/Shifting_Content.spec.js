import { test, expect } from '@playwright/test';

test.describe.parallel("Herokuapp Complete Test-through (with beforeEach)", () => {

    test.beforeEach(async ({ page }) => {
        await page.goto("https://the-internet.herokuapp.com");
    });

    test("Shifting Content", async ({ page }) => {
        test.setTimeout(60000);   // many page reloads (the random parts may need several), so this test needs more time than the default

        // The page has three examples. In the menu and image examples the element is shifted to the left by 'pixel_shift' pixels:
        //   - by default (25 pixels) the shift is switched on and off by every second page load
        //   - with ?mode=random it is switched on and off at random
        // In the list example the line "Important Information You're Looking For" is always there, but it moves to a different place
        // among the other (random) lines.
        // The test checks each of these facts by reloading the page and measuring (random parts reload until the change has been seen,
        // or give up after maxLoads loads).

        const maxLoads = 12;
        const defaultShift = 25;
        const shiftPixels = 100;

        // Measures the page once, reloads and measures again, until isDone(samples) is true or maxLoads is reached. Returns all the samples.
        async function sampleReloads(measure, isDone) {
            const samples = [await measure()];
            while (!isDone(samples) && samples.length < maxLoads) {
                await page.reload();
                samples.push(await measure());
            }
            return samples;
        }

        const getX = async (locator) => (await locator.boundingBox()).x;
        const hasVariety = (samples) => new Set(samples).size > 1;

        // Default mode: every page load switches between the normal position and a position shifted to the left by defaultShift pixels.
        // Returns the normal (right-most) x position.
        function assertAlternates(name, xPositions) {
            console.log(`${name} x positions on default loads: ${xPositions.map(x => Math.round(x)).join(", ")}`);
            const normalX = Math.max(...xPositions);
            xPositions.forEach((x, i) => {
                expect(x, `${name} on load #${i + 1}`).toBeCloseTo(xPositions[i % 2], 0);   // loads 1, 3, 5... and 2, 4, 6... must match each other
            });
            expect(normalX - Math.min(...xPositions), `${name} shift size`).toBeCloseTo(defaultShift, 0);
            return normalX;
        }

        // Random mode: the element must have been seen both in its normal position and shifted to the left by exactly shiftPixels
        function assertShifted(name, xPositions, normalX) {
            console.log(`${name} x positions in random mode: ${xPositions.map(x => Math.round(x)).join(", ")}`);
            expect(hasVariety(xPositions), `${name} never shifted in ${xPositions.length} loads`).toBe(true);
            expect(Math.max(...xPositions), `${name} normal position`).toBeCloseTo(normalX, 0);
            expect(Math.min(...xPositions), `${name} shifted position`).toBeCloseTo(normalX - shiftPixels, 0);
        }


        await page.getByRole("link", { name: "Shifting Content" }).click();
        await expect(page.locator("#content")).toBeVisible();

        const menuExample = page.getByRole("link", { name: 'Example 1: Menu Element' });
        const imageExample = page.getByRole("link", { name: 'Example 2: An image' });
        const listExample = page.getByRole("link", { name: 'Example 3: List' });

        await expect(menuExample).toBeVisible();
        await expect(imageExample).toBeVisible();
        await expect(listExample).toBeVisible();


        // ---------- Example 1: Menu Element (the 'Gallery' link is the one that shifts) ----------

        await menuExample.click();
        const galleryLink = page.locator("a.shift");
        await expect(galleryLink).toBeVisible();

        const menuDefaultXs = [await getX(galleryLink)];
        for (let i = 0; i < 5; i++) {
            await page.reload();
            menuDefaultXs.push(await getX(galleryLink));
        }
        const menuNormalX = assertAlternates("Menu", menuDefaultXs);

        await page.goto(`/shifting_content/menu?mode=random&pixel_shift=${shiftPixels}`);
        assertShifted("Menu", await sampleReloads(() => getX(galleryLink), hasVariety), menuNormalX);


        // ---------- Example 2: An image ----------

        await page.goto("/shifting_content");
        await imageExample.click();
        const image = page.locator("img.shift");
        await expect(image).toBeVisible();

        const imageDefaultXs = [await getX(image)];
        for (let i = 0; i < 5; i++) {
            await page.reload();
            imageDefaultXs.push(await getX(image));
        }
        const imageNormalX = assertAlternates("Image", imageDefaultXs);

        await page.goto(`/shifting_content/image?mode=random&pixel_shift=${shiftPixels}`);
        assertShifted("Image", await sampleReloads(() => getX(image), hasVariety), imageNormalX);


        // ---------- Example 3: List (the 'Important Information' line changes its place) ----------

        await page.goto("/shifting_content");
        await listExample.click();
        const listBox = page.locator("#content .large-6.columns.large-centered");   // (the page footer has the same classes, so it is scoped to #content)
        await expect(listBox).toBeVisible();

        const getImportantLineNumber = async () => {
            const lines = (await listBox.innerText()).split("\n").map(line => line.trim()).filter(line => line !== "");
            return lines.findIndex(line => line.includes("Important Information You're Looking For"));
        };

        const lineNumbers = await sampleReloads(getImportantLineNumber, hasVariety);
        console.log(`'Important Information' line numbers: ${lineNumbers.join(", ")}`);
        expect(lineNumbers.every(n => n >= 0), "The 'Important Information' line is missing on some load").toBe(true);
        expect(hasVariety(lineNumbers), `The 'Important Information' line never moved in ${lineNumbers.length} loads`).toBe(true);
    });

});
