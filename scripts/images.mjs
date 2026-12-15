import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";

const dir = "public/images/optimized/";
await mkdir(dir, { recursive: true });
const sources = {
  plummo: "public/images/work/plummo.png",
  "dlp-friends": "public/images/work/dlp.png",
  parcoria: "src/assets/parcoria.png",
  day: "src/assets/day.png",
  thunder: "src/assets/thunder.jpg",
  phantom: "src/assets/backgrounds/phantom.jpg",
  "portfolio-v2": "public/images/share.jpg",
};
for (const folder of ["public/images/gallery", "src/assets/backgrounds"]) {
  for (const file of await readdir(folder)) {
    if (file.endsWith(".webp")) sources[file.slice(0, -5)] = folder + "/" + file;
  }
}

for (const [slug, src] of Object.entries(sources)) {
  const background = [
    "thunder",
    "phantom",
    "library",
    "game",
    "board",
    "mac",
  ].includes(slug);
  const phone = ["plummo", "dlp-friends", "parcoria", "day"].includes(slug);
  const file = dir + slug;
  await sharp(src)
    .resize({
      width: background ? 720 : phone ? 640 : 900,
      withoutEnlargement: true,
    })
    .webp({ quality: background ? 63 : 85, effort: 6 })
    .toFile(file + ".webp");
  if (background) {
    const poster = ["thunder", "phantom"].includes(slug);
    await sharp(src)
      .resize(poster ? 272 : 540, 432, { fit: "cover" })
      .webp({ quality: poster ? 64 : 57, effort: 6 })
      .toFile(file + "-sm.webp");
    continue;
  }
  if (slug !== "day") await sharp(src)
    .resize({
      width: 112,
      height: 90,
      fit: "cover",
      position: phone ? "top" : "centre",
    })
    .webp({ quality: 76 })
    .toFile(file + "-thumb.webp");
  await sharp(src)
    .resize({ width: phone ? 280 : 540, withoutEnlargement: true })
    .webp({ quality: 79, effort: 6 })
    .toFile(file + "-sm.webp");
  // Bake the colour wash once instead of blurring full-size images during swipes.
  if (!phone)
    await sharp(file + "-sm.webp")
      .resize(32, 26)
      .blur(3)
      .modulate({ saturation: 2 })
      .webp()
      .toFile(file + "-wash.webp");
}
