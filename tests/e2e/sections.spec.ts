import { test, expect } from "@playwright/test";

test.describe("Projets – affichage des cartes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator("#projects").scrollIntoViewIfNeeded();
  });

  test("les 9 fiches sont accessibles dans les deux vues", async ({ page }) => {
    const links = page.locator("#projects article a");
    await expect(links).toHaveCount(9);
    await expect(page.locator("#projects-heading")).toContainText(
      "Mes projets"
    );
    await expect(page.locator("#projects h3")).toContainText([
      "Plummo",
      "Parcoria",
      "DLP Friends",
      "Guide WAKFU",
      "Lecture rapide",
      "Mahasiah",
    ]);
    await page.getByRole("button", { name: "Vue en liste" }).click();
    await expect(page.locator(".cover").first()).toBeHidden();
    await expect(links.last()).toBeVisible();
    await page.getByRole("button", { name: "Vue en grille" }).click();
    await expect(page.locator(".cover").first()).toBeVisible();
    await links.first().click();
    await expect(page.locator("h1")).toContainText("Plummo");
    await expect(page.getByText("Code sur GitHub")).toHaveAttribute(
      "href",
      "https://github.com/zdossantos/plummo"
    );
  });
  test("chaque fiche possède un titre unique, un lien canonique et un balisage cohérent", async ({
    page,
  }) => {
    const paths = await page
      .locator("#projects article a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
    const titles = new Set();
    const descriptions = new Set();
    const sitemap = await (await page.request.get("/sitemap-0.xml")).text();
    for (const path of paths) {
      await page.goto(path);
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical!).pathname).toBe(path);
      expect(sitemap).toContain("<loc>" + canonical + "</loc>");
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        canonical!
      );
      const card = new URL(
        "/images/social/" + path.split("/")[2] + ".jpg",
        canonical!
      ).href;
      for (const selector of [
        'meta[property="og:image"]',
        'meta[name="twitter:image"]',
      ]) {
        await expect(page.locator(selector)).toHaveAttribute("content", card);
      }
      const response = await page.request.get(new URL(card).pathname);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/jpeg");
      const data = JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent())!
      );
      expect(data["@graph"]).toContainEqual(
        expect.objectContaining({
          "@type": "CreativeWork",
          url: canonical,
          image: card,
        })
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      ).toBe(true);
      await expect(page.locator(".case-study h2")).toBeVisible();
      await expect(page.locator('.case-study a[href="#freelance"]')).toBeVisible();
      await page.locator(".next-project img").scrollIntoViewIfNeeded();
      await expect.poll(() => page.evaluate(() =>
        Array.from(document.images).every(i => i.naturalWidth > 0)
      )).toBe(true);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description).toContain(await page.locator("h1").innerText());
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", description!);
      expect(data["@graph"]).toContainEqual(
        expect.objectContaining({ "@type": "WebPage", description })
      );
      descriptions.add(description);
      titles.add(await page.title());
    }
    expect(titles.size).toBe(paths.length);
    expect(descriptions.size).toBe(paths.length);
  });
});

test.describe("Freelance – section CTA", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator("#freelance").scrollIntoViewIfNeeded();
  });

  test('bouton "Voir mon profil Malt" est visible et cliquable', async ({
    page,
  }) => {
    const maltBtn = page.locator("#freelance a[href*='malt.com']").first();
    await expect(maltBtn).toBeVisible();
    await expect(maltBtn).toBeEnabled();
  });

  test('bouton "Me contacter" (mailto) est visible', async ({ page }) => {
    const contactBtn = page.locator("#freelance a[href^='mailto:']").first();
    await expect(contactBtn).toBeVisible();
  });

  test("les modalités de travail sont explicites", async ({ page }) => {
    await expect(page.locator("#freelance")).toContainText(
      "Dijon & à distance"
    );
  });
});

test.describe("Stack – compétences", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.locator("#stack").scrollIntoViewIfNeeded();
  });

  test("le titre de la section Stack est visible", async ({ page }) => {
    const heading = page.locator("#stack-heading");
    await expect(heading).toBeVisible();
  });

  test("au moins une catégorie de compétence est affichée", async ({
    page,
  }) => {
    await page.waitForFunction(() => {
      const section = document.querySelector("#stack");
      if (!section) return false;
      return section.querySelectorAll("h3").length > 0;
    });
    const categories = page.locator("#stack h3");
    const count = await categories.count();
    expect(count).toBeGreaterThan(0);
  });
});
