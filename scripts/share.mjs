// Run against the local Astro preview, then rebuild to include the cards.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir("public/images/social", { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    baseURL: "http://localhost:4321",
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await page.goto("/");
  const paths = await page
    .locator("#projects article a")
    .evaluateAll((links) => links.map((a) => a.pathname));
  for (const path of paths) {
    await page.goto(path);
    await page.addStyleTag({
      content: `
      body > :not(main), body .dock, main .detail > :not(.story), .story .zoom,
      .story .vibe, .story p:not(:has(strong)), .story a { display:none }
      main, .detail, .story {width:100%;margin:0;padding:0;border:0}
      .story {height:630px;display:grid;grid-template-columns:46% 54%;gap:0;align-items:center}
      .story > div:first-child {padding:0 40px 0 52px}
      .story h1 {font-size:66px;letter-spacing:-.06em}
      .story h1::before {content:"Zacharie Dos Santos";display:block;font-size:25px;letter-spacing:-.04em;color:#acbdff;margin-bottom:32px}
      .story strong {font-weight:400;font-size:24px;line-height:1.35}
      .story .viewer, .story .photo, .story .cover, .story .artwork {width:100%;height:630px;border-radius:0}
    `,
    });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((i) => i.closest(".story"))
          .map((i) => i.decode())
      );
    });
    const slug = path.split("/")[2];
    await page.screenshot({
      path: `public/images/social/${slug}.jpg`,
      quality: 87,
    });
  }
} finally {
  await browser.close();
}
