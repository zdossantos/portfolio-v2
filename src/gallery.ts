const get = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!;
const catalog = get(".catalog");
const collection = get(".collection");
const track = get(".sleeves");
const cards = Array.from(track.querySelectorAll("article"));
const controls = get(".controls");
const toggle = get(".switch");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const strip = get(".filmstrip");
const spill = collection.querySelectorAll(".spill > div");
const galleryButtons = strip.querySelectorAll("button");
galleryButtons.forEach((frame, i) => (frame.onclick = () => select(i)));
strip.hidden = false;
let active = 0;
function select(index: number) {
  const n = cards.length;
  active = (index + n) % n;
  history.replaceState({ ...history.state, slide: active }, "");
  const list = catalog.classList.contains("list");
  cards.forEach((card, i) => {
    spill[i].classList.toggle("lit", i === active);
    galleryButtons[i].setAttribute("aria-pressed", String(i === active));
    const offset = ((i - active + n + n / 2) % n) - n / 2;
    card.style.setProperty(
      "--offset",
      String(Math.max(-2, Math.min(2, offset)))
    );
    card.style.setProperty("--depth", String(Math.min(2, Math.abs(offset))));
    card.classList.toggle("current", i === active);
    card.querySelector("a")!.tabIndex = list || i === active ? 0 : -1;
    if (!list && Math.abs(offset) > 1) card.setAttribute("aria-hidden", "true");
    else card.removeAttribute("aria-hidden");
  });
  const title = cards[active].querySelector("h3")!.textContent;
  controls.querySelector("output")!.textContent =
    String(active + 1).padStart(2, "0") + " / " + n;
  controls.querySelector("output")!.setAttribute("aria-label", title!);
}
select(Number.isInteger(history.state?.slide) ? history.state.slide : 0);
collection.classList.add("ready");
toggle.hidden = false;
const buttons = toggle.querySelectorAll("button");
buttons.forEach(
  (button, index) =>
    (button.onclick = () => {
      catalog.classList.toggle("list", index === 1);
      buttons.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button))
      );
      select(active);
    })
);
controls
  .querySelectorAll("button")
  .forEach((b, i) => (b.onclick = () => select(active + (i ? 1 : -1))));
collection.addEventListener("keydown", (event) => {
  if (
    catalog.classList.contains("list") ||
    !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
  )
    return;
  event.preventDefault();
  select(
    event.key === "Home"
      ? 0
      : event.key === "End"
      ? cards.length - 1
      : active + (event.key === "ArrowLeft" ? -1 : 1)
  );
  if (strip.contains(document.activeElement))
    galleryButtons[active].focus({ preventScroll: true });
  if (track.contains(document.activeElement))
    cards[active].querySelector("a")!.focus({ preventScroll: true });
});
let start: number | undefined,
  startY = 0,
  dragged = false;
track.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || catalog.classList.contains("list"))
    return;
  start = e.clientX;
  startY = e.clientY;
  dragged = false;
};
track.ondragstart = (e) => e.preventDefault();
track.onpointermove = (e) => {
  if (start === undefined || !e.isPrimary) return;
  const delta = e.clientX - start;
  if (!dragged) {
    const dy = Math.abs(e.clientY - startY);
    if (Math.max(dy, Math.abs(delta)) < 8) return;
    if (dy > Math.abs(delta)) {
      start = undefined;
      return;
    }
    dragged = true;
    track.setPointerCapture(e.pointerId);
    track.classList.add("dragging");
  }
  if (!reduced.matches)
    track.style.setProperty(
      "--drag",
      Math.max(-120, Math.min(120, delta * 0.55)) + "px"
    );
};
function release(e: PointerEvent) {
  if (start === undefined || !e.isPrimary) return;
  const delta = e.clientX - start;
  track.classList.remove("dragging");
  track.style.removeProperty("--drag");
  if (dragged && e.type === "pointerup" && Math.abs(delta) > 32)
    select(active - Math.sign(delta));
  start = undefined;
}
track.onpointerup = track.onpointercancel = release;
track.onpointerleave = () => {
  if (!dragged) start = undefined;
};
cards.forEach(
  (card, i) =>
    (card.onclick = (e) => {
      if (catalog.classList.contains("list")) return;
      if (dragged && e.detail) {
        e.preventDefault();
        return;
      }
      if (i !== active) {
        e.preventDefault();
        select(i);
        card.querySelector("a")!.focus({ preventScroll: true });
      }
    })
);

// Local light follows the pointer while the posters lift.
document.querySelectorAll<HTMLElement>(".featured a").forEach((link) => {
  let frame = 0;
  let pointer: PointerEvent;
  function paintLight() {
    frame = 0;
    const e = pointer;
    const rect = link.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width,
      y = (e.clientY - rect.top) / rect.height;
    link.style.setProperty("--x", x * 100 + "%");
    link.style.setProperty("--y", y * 100 + "%");
    link.style.setProperty("--rx", (0.5 - y) * 12 + "deg");
    link.style.setProperty("--lift", "-6px");
  }
  link.onpointermove = (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    pointer = e;
    if (!frame) frame = requestAnimationFrame(paintLight);
  };
  link.onpointerleave = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    link.style.removeProperty("--rx");
    link.style.removeProperty("--lift");
  };
});
