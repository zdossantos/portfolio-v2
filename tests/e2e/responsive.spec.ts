import { test, expect } from "@playwright/test";
import sharp from "sharp";

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`Responsive – ${viewport.name} (${viewport.width}x${viewport.height})`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("la page se charge sans overflow horizontal", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");

      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = await page.evaluate(() => window.innerWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1);
    });

    test("le h1 est visible", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("h1")).toBeVisible();
    });

    test("le nom complet tient dans la largeur de l’écran", async ({ page }) => {
      await page.goto("/");
      const title = page.getByRole("heading", { name: "Zacharie Dos Santos" });
      await expect(title).toBeVisible();
      expect(await title.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    });

    test("la navigation est visible", async ({ page }) => {
      await page.goto("/");
      const navigation = page.getByRole("navigation");
      await expect(navigation).toBeVisible();
    });
  });
}

// A clipped gradient can truncate a glyph even when scrollWidth is correct.
test("le dégradé laisse toutes les lettres du nom visibles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: `
    .horizon { visibility: hidden }
    .hero .surname { background-image: linear-gradient(white,white) }
  ` });
  const title = page.locator(".hero h1");
  const pixels = async () => sharp(await title.screenshot({ scale: "css" }))
    .greyscale().raw().toBuffer();
  for (const width of [320, 390, 740, 741, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const gradient = await pixels();
    const style = await page.addStyleTag({ content: ".hero .surname { background: none; color: white }" });
    const plain = await pixels();
    await style.evaluate(el => el.parentNode?.removeChild(el));
    expect(gradient.length).toBe(plain.length);
    expect(plain.some((value, i) => value - gradient[i] > 90), `Lettre tronquée à ${width}px`).toBe(false);
  }
});
