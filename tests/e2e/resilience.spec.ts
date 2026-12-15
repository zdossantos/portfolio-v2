import { test, expect } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("si le module échoue, chaque carte reste accessible par défilement natif", async ({ page }) => {
  await page.route("**/_astro/*.js", route => route.abort());
  await page.goto("/");
  await expect(page.locator(".switch")).toBeHidden();
  const links = page.locator(".sleeves a");
  await expect(links).toHaveCount(6);
  for (const link of await links.all()) {
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport();
    await expect(link).toBeVisible();
  }
  await links.last().click();
  await expect(page).toHaveURL(/portfolio-v2\/$/);
});

test("la vue liste et le choix de compétence survivent au retour et au rechargement", async ({ page }) => {
  await page.goto("/");
  const list = page.getByRole("button", { name: "Vue en liste" });
  await list.click();
  await page.locator(".sleeves a").last().click();
  await expect(page).toHaveURL(/portfolio-v2\/$/);
  await page.goBack();
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-family="Mobile"]').click();
  await page.locator('[value="Jetpack Compose"]').click();
  await page.locator("#preview a").click();
  await expect(page).toHaveURL(/parcoria\/$/);
  await page.goBack();
  await page.reload();
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[value="Jetpack Compose"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#preview h3")).toHaveText("Parcoria");
  await page.locator('[data-family="Vibe coding"]').click();
  for (const slug of ["dlp-friends", "plummo", "guide-wakfu"]) {
    await page.locator(`.matches [data-slug="${slug}"]`).click();
    expect(await page.locator(".sample img").count()).toBeLessThanOrEqual(2);
  }
  await page.reload();
  await expect(page.locator('[data-family="Vibe coding"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#preview h3")).toHaveText("Guide WAKFU");
});

test("Parcoria attend le choix de la deuxième capture avant de la télécharger", async ({ page }) => {
  const requests = new Set<string>();
  page.on("request", r => requests.add(new URL(r.url()).pathname));
  await page.goto("/projets/parcoria/");
  const path = await page.locator("dialog template").evaluate((el: HTMLTemplateElement) =>
    el.content.querySelectorAll("img")[1].getAttribute("src")!
  );
  const second = page.locator("dialog img").last();
  await page.locator(".zoom").click();
  await page.locator("dialog img").first().evaluate((img: HTMLImageElement) => img.decode());
  expect(requests.has(path)).toBe(false);
  await page.getByRole("button", { name: "Ma journée" }).click();
  await second.evaluate((img: HTMLImageElement) => img.decode());
  expect(requests.has(path)).toBe(true);
});

test("le sitemap annoncé dans robots.txt correspond au domaine canonique", async ({ page }) => {
  await page.goto("/");
  const canonical = await page.locator('[rel="canonical"]').getAttribute("href");
  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: " + new URL("/sitemap-index.xml", canonical!));
});

test("un glissement tactile horizontal change de carte sans ouvrir la fiche", async ({ page, context, browserName, isMobile }) => {
  test.skip(browserName !== "chromium" || !isMobile, "Injection tactile CDP sur Chromium mobile");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const card = page.locator(".current");
  await card.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  const box = (await card.boundingBox())!;
  const session = await context.newCDPSession(page);
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{x, y}] });
  for (let dx = 10; dx <= 100; dx += 10)
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{x: x - dx, y}] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(card).toContainText("Lecture rapide");
  await expect(page.locator(".sleeves")).not.toHaveClass(/dragging/);
  await expect(page).toHaveURL("/");
});
