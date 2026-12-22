import { test, expect } from "@playwright/test";

const service = "/developpeur-laravel-freelance/";

test("de l’accueil à la prestation, à la preuve puis au contact sans JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('.hero a[href="#freelance"].action')).toBeInViewport();
  await page.locator(`.hero a[href="${service}"]`).click();
  await expect(page.locator("h1")).toHaveText(/Développeur Laravel freelance/);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(canonical!).pathname).toBe(service);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical!);
  for (const path of ["/sitemap-0.xml", "/llms.txt"]) {
    expect(await (await page.request.get(path)).text()).toContain(canonical);
  }
  const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)["@graph"];
  expect(graph).toContainEqual(expect.objectContaining({ "@type": "Service", url: canonical }));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('main a[href="/projets/plummo/"]').click();
  await expect(page.locator(`main a[href="${service}"]`)).toBeVisible();
  await page.locator('main a[href="#freelance"]').click();
  await expect(page.locator('footer a[href^="mailto:"]')).toBeInViewport();
  await page.close();
});

test("Analytics reste inactif en local, même avec un choix mémorisé", async ({ page }) => {
  const requests: string[] = [];
  await page.route(/googletagmanager|google-analytics/, route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => localStorage.setItem("analytics", "yes"));
  await page.goto("/");
  expect(requests).toEqual([]);
  await expect(page.locator("#analytics")).toBeHidden();
});

test("sur un hôte public simulé, le choix contrôle la mesure des contacts", async ({ page }) => {
  const html = await (await page.request.get("/")).text();
  test.skip(!html.includes("googletagmanager"), "Build sans identifiant GA");
  const tags: string[] = [];
  await page.route("**/*", route => {
    const req = route.request();
    if (req.resourceType() === "stylesheet") {
      return route.fulfill({ path: "dist" + new URL(req.url()).pathname });
    }
    if (req.url().includes("googletagmanager")) tags.push(req.url());
    return route.fulfill(req.isNavigationRequest() ? { contentType: "text/html", body: html } : { body: "" });
  });
  await page.goto("https://www.zdossantos.fr/");
  expect(tags).toEqual([]);
  const toggle = page.locator("#analytics input");
  await toggle.check();
  await expect.poll(() => tags.length).toBe(1);
  await page.reload();
  await expect(toggle).toBeChecked();
  await expect.poll(() => tags.length).toBe(2);
  await page.evaluate(() => document.addEventListener("click", e => {
    if (e.target instanceof Element && e.target.closest("a")) e.preventDefault();
  }));
  await page.locator('footer a[href^="mailto:"]').click();
  await page.locator('footer a[href*="malt.com"]').click();
  await page.locator('.dock a[href*="linkedin.com"]').click();
  const events = await page.evaluate(() => {
    const { dataLayer } = window as typeof window & { dataLayer: IArguments[] };
    return dataLayer.map(args => [args[0], args[1]]);
  });
  expect(events.filter(([command]) => command === "config")).toHaveLength(1);
  expect(events).toContainEqual(["event", "click_email"]);
  expect(events).toContainEqual(["event", "click_malt"]);
  expect(events).toContainEqual(["event", "click_linkedin"]);
  await toggle.uncheck();
  await page.reload();
  await expect(toggle).not.toBeChecked();
  expect(tags).toHaveLength(2);
});
