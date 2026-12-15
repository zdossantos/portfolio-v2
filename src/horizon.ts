const sky = document.querySelector<HTMLElement>(".horizon")!;
const canvas = sky.querySelector("canvas")!;
const ctx = canvas.getContext("2d");

// Rasterize the landscape once at its display size. Only the small lights move.
function draw(context: CanvasRenderingContext2D, w: number, h: number) {
  const scale = Math.min(devicePixelRatio, 1.6);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  context.scale(scale, scale);
  context.fillStyle = "#c6d9ff";
  const stars = Math.min(390, Math.ceil(w * 0.45));
  for (let i = 1; i <= stars; i++) {
    const x = (i * 0.61803399) % 1;
    const y = (i * i * 0.41371) % 1;
    context.globalAlpha = 0.35 + 0.27 * Math.sin(x * 478);
    context.beginPath();
    context.arc(x * w, y * h, 0.3 + (i % 11) * 0.065, 0, Math.PI * 2);
    context.fill();
  }
  const glow = context.createLinearGradient(0, 0, w, 0);
  glow.addColorStop(0, "#195aff");
  glow.addColorStop(0.24, "#7150ff");
  glow.addColorStop(0.51, "#549eff");
  glow.addColorStop(0.72, "#d078ff");
  glow.addColorStop(1, "#ff815e");
  context.strokeStyle = glow;
  context.globalCompositeOperation = "lighter";
  const mobile = w < 700;
  const lines = mobile ? 48 : 80;
  const steps = Math.min(180, Math.ceil(w / 8));
  for (let i = 0; i < lines; i++) {
    const z = i / lines;
    context.beginPath();
    for (let j = 0; j <= steps; j++) {
      const x = j / steps;
      const edge = Math.abs(2 * x - 1) ** 1.45 * (mobile ? 0.49 : 1);
      const fold =
        Math.sin(8 * x + z * 4.4 + 0.78) +
        0.51 * Math.sin(17 * x - z * 4.7 - 0.585) +
        0.28 * Math.cos(21 * x + z * 5 + 0.51);
      const y =
        (mobile ? 0.78 : 0.735) +
        0.21 * z -
        0.19 * edge +
        (0.019 + edge * 0.125) * fold;
      context.lineTo(x * w, h * y);
    }
    context.lineWidth = i % 8 === 0 ? 1.3 : 0.78;
    context.globalAlpha = 0.07 + 0.46 * Math.sin(z * Math.PI) ** 0.8;
    context.stroke();
  }
}

if (ctx) {
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width && height) draw(ctx, width, height);
  }).observe(canvas);
}

let visible = false;
function update() {
  sky.classList.toggle("running", visible && !document.hidden);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(sky);
document.addEventListener("visibilitychange", update);
