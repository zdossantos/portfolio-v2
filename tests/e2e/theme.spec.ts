import { expect, test } from "@playwright/test";

test("l’apparence suit le système sauf si un choix manuel est enregistré", async ({ page }) => {
  const picker = page.getByRole("combobox", { name: "Apparence" });
  const background = () => page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(picker).toHaveValue("system");
  const dark = await background();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(background).not.toBe(dark);
  const light = await background();

  await picker.selectOption("dark");
  await expect.poll(background).toBe(dark);
  await page.goto("/projets/parcoria/");
  await expect(picker).toHaveValue("dark");
  await expect.poll(background).toBe(dark);
  await picker.selectOption("light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(background).toBe(light);
  await picker.selectOption("system");
  await expect.poll(background).toBe(dark);
  await page.reload();
  await expect(picker).toHaveValue("system");
});

test("le thème reste modifiable si le stockage est bloqué", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  const picker = page.getByRole("combobox", { name: "Apparence" });
  await picker.selectOption("light");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await picker.selectOption("dark");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});
