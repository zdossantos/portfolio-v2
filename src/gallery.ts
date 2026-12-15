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
galleryButtons.forEach((button, i) => {
  button.onclick = () => {
    select(i);
    button.focus({ preventScroll: true });
  };
});
const buttons = toggle.querySelectorAll("button");
const output = controls.querySelector("output")!;
let active = -1;
let list = false;

function select(index: number, asList = list) {
  const n = cards.length;
  const next = (index + n) % n;
  if (next === active && list === asList) return;
  if (active !== -1)
    history.replaceState({ ...history.state, slide: next, list: asList }, "");
  if (asList !== list) {
    list = asList;
    catalog.classList.toggle("list", list);
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === Number(list))));
  }
  active = next;
  cards.forEach((card, i) => {
    spill[i].classList.toggle("lit", i === active);
    galleryButtons[i].setAttribute("aria-pressed", String(i === active));
    const offset = ((i - active + n + n / 2) % n) - n / 2;
    // Keep previously seen images for the outgoing animation.
    if (!list && Math.abs(offset) <= 1) card.classList.add("loaded");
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
  output.textContent =
    String(active + 1).padStart(2, "0") + " / " + n;
  output.setAttribute("aria-label", title!);
}
const saved = history.state?.slide;
select(Number.isInteger(saved) && saved >= 0 && saved < cards.length ? saved : 0,
  history.state?.list === true);
collection.classList.add("ready");
const approach = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  collection.classList.add("nearby");
  approach.disconnect();
}, { rootMargin: "240px 0px" });
approach.observe(track);
strip.hidden = toggle.hidden = false;
buttons.forEach((button, i) => (button.onclick = () => select(active, i === 1)));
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
let dragFrame = 0;
let dragOffset = 0;
function paintDrag() {
  dragFrame = 0;
  track.style.setProperty("--drag", dragOffset + "px");
}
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
  if (!reduced.matches) {
    dragOffset = Math.max(-120, Math.min(120, delta * 0.55));
    if (!dragFrame) dragFrame = requestAnimationFrame(paintDrag);
  }
};
function release(e: PointerEvent) {
  if (start === undefined || !e.isPrimary) return;
  const delta = e.clientX - start;
  cancelAnimationFrame(dragFrame);
  dragFrame = 0;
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
