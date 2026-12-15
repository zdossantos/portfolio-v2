import { test, expect } from "@playwright/test";

test("l’accueil présente le profil avant la galerie", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero h1")).toHaveText("Zacharie Dos Santos");
  await expect(page.locator(".hero a[href^='/projets/']")).toHaveCount(0);
  await expect(page.locator(".dock a")).toHaveCount(4);
  for (const poster of await page.locator(".featured .cover").all()) {
    await expect(poster).toBeInViewport();
  }
  await page.getByRole("link", { name: "Projets", exact: true }).click();
  await expect(page.locator("#projects")).toBeInViewport();
});

test("les compétences et les projets restent accessibles sans JavaScript", async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator("#projects article a")).toHaveCount(9);
  await page.getByRole("link", { name: "Compétences", exact: true }).click();
  await page.locator("#stack a").first().click();
  await expect(page).toHaveURL(/\/projets\/plummo\/$/);
  await page.close();
});

test("la galerie boucle au clavier et ouvre la bonne fiche", async ({
  page,
}) => {
  await page.goto("/");
  const active = page.locator(".current a");
  await active.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(active).toContainText("Portfolio v2");
  await page.keyboard.press("ArrowRight");
  await expect(active).toContainText("Guide WAKFU");
  await page.keyboard.press("ArrowRight");
  await expect(active).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/lecture-rapide\/$/);
  await expect(page.locator(".story .photo .subject")).toBeVisible();
  await page.goBack();
  await expect(active).toContainText("Lecture rapide");
});

test("glissement sans navigation et mouvement réduit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const current = page.locator(".current");
  await current.scrollIntoViewIfNeeded();
  const box = (await current.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 10 });
  await page.mouse.up();
  await expect(current).toContainText("Lecture rapide");
  await expect(current.locator(".subject")).toHaveCSS(
    "transition-duration",
    "0s"
  );
  await page.getByRole("button", { name: "Projet suivant" }).click();
  await expect(current).toContainText("Mahasiah");
});

test("chaque projet secondaire affiche une image chargée", async ({ page }) => {
  await page.goto("/");
  const images = page.locator(".sleeves img.subject");
  await expect(images).toHaveCount(6);
  await page.locator(".collection").scrollIntoViewIfNeeded();
  for (let i = 0; i < 6; i++) {
    const current = page.locator(".current .subject");
    await current.evaluate((el: HTMLImageElement) => el.decode());
    await page.getByRole("button", { name: "Projet suivant" }).click();
  }
  await expect(page.locator(".sleeves svg")).toHaveCount(0);
});

test("le ciel reste silencieux et les lumières se mettent en pause", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("audio, .sound, .keys")).toHaveCount(0);
  const meteor = page.locator(".meteor").first();
  await expect(meteor).toHaveCSS("animation-play-state", "running");
  await expect(page.locator(".freeze")).toHaveCount(0);
  const still = await page
    .locator("canvas")
    .evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.locator(".hero h1").click();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      )
  );
  expect(
    await page
      .locator("canvas")
      .evaluate(
        (el: HTMLCanvasElement, previous: string) =>
          el.toDataURL() === previous,
        still
      )
  ).toBe(true);
  await expect(meteor).toHaveCSS("animation-play-state", "running");
  await page
    .locator("#stack")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(meteor).toHaveCSS("animation-play-state", "paused");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(meteor).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(meteor).toHaveCSS("animation-name", "none");
});

test("les miniatures donnent un accès direct et suivent le clavier", async ({
  page,
}) => {
  await page.goto("/");
  const strip = page.locator(".filmstrip");
  await strip.getByRole("button", { name: "Mahasiah" }).click();
  await expect(page.locator(".current")).toContainText("Mahasiah");
  await page.keyboard.press("Home");
  await expect(
    strip.getByRole("button", { name: "Guide WAKFU" })
  ).toBeFocused();
  await expect(page.locator(".current")).toContainText("Guide WAKFU");
});

test("Parcoria affiche les deux captures en grand", async ({ page }) => {
  await page.goto("/projets/parcoria/");
  await page.getByRole("button", { name: "Agrandir le visuel" }).click();
  const viewer = page.getByRole("dialog");
  await expect(viewer.getByAltText("Accueil de Parcoria")).toBeVisible();
  await viewer.getByRole("button", { name: "Ma journée" }).click();
  await expect(
    viewer.getByAltText("Détail d’une journée dans Parcoria")
  ).toBeVisible();
  for (const img of await viewer.locator("img").all())
    await img.evaluate((el: HTMLImageElement) => el.decode());
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("seul le lien explicite ouvre la fiche depuis les compétences", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-family="Mobile"]').click();
  await page.locator('[value="Jetpack Compose"]').click();
  await page.locator('[data-family="Web"]').click();
  await page.locator('[data-family="Mobile"]').click();
  await expect(page.locator("#preview .caption div > span")).toHaveText(
    "Jetpack Compose"
  );
  await expect(page.locator(".matches")).toBeHidden();
  const example = page.locator(".example");
  await expect(example.locator("h3")).toHaveText("Parcoria");
  await expect(example.locator(".lit")).toHaveAttribute(
    "data-project",
    "parcoria"
  );
  await example.click();
  await expect(page).toHaveURL("/");
  await example.getByRole("link", { name: "Voir le projet Parcoria" }).click();
  await expect(page).toHaveURL(/projets\/parcoria\/$/);
});

test("chaque compétence donne accès à toutes ses réalisations", async ({
  page,
}) => {
  await page.goto("/");
  const expected = {
    "Vue.js": [
      "plummo",
      "dlp-friends",
      "lecture-rapide",
      "dofus-wanted",
      "life-game",
    ],
    TypeScript: ["plummo", "dlp-friends", "guide-wakfu", "portfolio-v2"],
    Laravel: ["plummo", "dlp-friends", "life-game"],
    WebSocket: ["plummo", "dlp-friends", "dofus-wanted"],
    "Vibe coding": [
      "plummo",
      "parcoria",
      "dlp-friends",
      "guide-wakfu",
      "portfolio-v2",
    ],
  };
  for (const [skill, slugs] of Object.entries(expected)) {
    if (skill === "WebSocket")
      await page.locator('[data-family="Intégrations"]').click();
    if (skill === "Vibe coding")
      await page.locator('[data-family="Vibe coding"]').click();
    else await page.locator(`#technologies [value="${skill}"]`).click();
    const links = page.locator(".matches button:visible");
    await expect(links).toHaveCount(slugs.length);
    expect(
      await links.evaluateAll((items) =>
        items.map((item) => item.getAttribute("data-slug"))
      )
    ).toEqual(slugs);
  }
  await expect(page.locator("#projects .vibe")).toHaveCount(0);
  const targets = page.locator(".matches");
  await targets.getByRole("button", { name: "Guide WAKFU" }).click();
  await expect(page.locator("#preview h3")).toHaveText("Guide WAKFU");
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "Voir le projet Guide WAKFU" }).click();
  await expect(page).toHaveURL(/guide-wakfu\/$/);
  await expect(page.locator(".story .vibe")).toHaveText("Vibe coding");
});

test("Vibe coding conserve la sélection et la position de lecture", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  const vibe = page.locator('[data-family="Vibe coding"]');
  await expect(vibe).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await vibe.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" })
  );
  const y = await page.evaluate(() => scrollY);
  if (isMobile) await vibe.tap();
  else await vibe.press("Enter");
  await expect(vibe).toHaveAttribute("aria-pressed", "true");
  for (const name of [
    "Parcoria",
    "DLP Friends",
    "Guide WAKFU",
    "Portfolio v2",
    "Plummo",
  ]) {
    const button = page.locator(".matches").getByRole("button", { name });
    if (isMobile) await button.tap();
    else await button.press("Space");
    await expect(page.locator("#preview h3")).toHaveText(name);
    await expect(page).toHaveURL("/");
  }
  if (!isMobile) await page.locator('.matches [data-slug="parcoria"]').hover();
  await expect(page.locator("#preview h3")).toHaveText("Plummo");
  await expect(vibe).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#examples a")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
});

test("les compétences restent lisibles pendant un aller-retour dans la galerie", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('[data-family="Intégrations"]').click();
  for (const fraction of [0.7, 0.3, 0.65, 0.2]) {
    await page.locator("#stack").evaluate(async (section, ratio) => {
      scrollBy({
        top: section.getBoundingClientRect().top - innerHeight * ratio,
        behavior: "instant",
      });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    }, fraction);
    await expect(page.locator(".workbench")).toHaveCSS("opacity", "1");
    await expect(page.locator(".families")).toBeInViewport();
  }
  await expect(page.locator('[data-family="Intégrations"]')).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("l'accueil évite de charger les originaux de la visionneuse", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#stack").scrollIntoViewIfNeeded();
  // WebKit can switch srcset candidates during layout, cancelling an early decode().
  const preview = page.locator(".sample .lit");
  await expect.poll(() => preview.evaluate((img: HTMLImageElement) =>
    img.complete && img.naturalWidth > 0
  )).toBe(true);
  await preview.evaluate((img: HTMLImageElement) => img.decode());
  const resources = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map((entry) => new URL(entry.name).pathname)
  );
  expect(
    resources.filter(
      (path) => /\.(png|jpg)$/.test(path) && !["/images/share.jpg", "/favicon.png"].includes(path)
    )
  ).toEqual([]);
  await expect(page.locator(".sample img")).toHaveCount(1);
});

test("les maquettes gardent leur format et restent dans la carte", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-family="Vibe coding"]').click();
  const frames = new Map<string, number[]>();
  for (const slug of ["plummo", "parcoria", "dlp-friends", "guide-wakfu", "portfolio-v2"]) {
    await page.locator(`.matches [data-slug="${slug}"]`).click();
    const card = page.locator("#preview");
    const image = card.locator(`.lit[data-project="${slug}"]`);
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    const format = (await card.getAttribute("data-format"))!;
    const frame = (await card.locator(".sample").boundingBox())!;
    const bounds = (await card.boundingBox())!;
    const caption = (await card.locator(".caption").boundingBox())!;
    const size = [frame.width, frame.height].map(Math.round);
    if (!frames.has(format)) frames.set(format, size);
    expect(size).toEqual(frames.get(format));
    expect(frame.x + frame.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
    expect(frame.y + frame.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
    expect(frame.x >= caption.x + caption.width - 1 || frame.y >= caption.y + caption.height - 1).toBe(true);
    if (format === "desktop" && bounds.width < 550) expect(frame.width).toBeGreaterThan(bounds.width * .8);
  }
  expect(frames.size).toBe(2);
});
