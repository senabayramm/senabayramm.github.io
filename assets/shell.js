/* =========================================================
   SHELL — Sena Bayram
   Promise: "Slow down. It grows."

   Premise 1 · RECIPROCITY: the site measures how fast the
     visitor moves and answers (fast = the ribs scatter).
   Premise 2 · TEMPORALITY: calm time grows the shell rib by
     rib; rushing winds it back; after 19:00 stars come out
     behind the shell.
   They depend on each other: calm behaviour moves time
   forward, hurried behaviour moves it back.

   Library: p5.js (drawing, pointer input, time)
   ========================================================= */


/* ---------- 1. SETTINGS — change these in the live demo ---------- */
const SETTINGS = {
  TURNS: 4.2,              // how many whorls the shell has
  GROWTH: 0.17,            // how fast the spiral widens (logarithmic spiral)
  START_SIZE: 0.12,        // shell size on arrival (0–1 of full size)
  RIBS_MAX: 420,           // ribs when fully grown
  SECONDS_TO_GROW: 25,     // calm seconds needed to grow the whole shell
  REWIND_SPEED: 3,         // seconds lost per second of rushing
  SPEED_LIMIT: 14,         // pixels per frame; above this counts as rushing
  SCATTER_RADIUS: 120,     // pixels around the pointer that get pushed
  NIGHT_FROM: 19,          // night plate from 19:00…
  NIGHT_UNTIL: 6,          // …until 06:00
  CARD_DELAY_MS: 220,      // delay between project cards appearing
  GUST_STRENGTH: 1,        // strength of the G-key gust
};

/* ---------- 2. ELEMENTS — each one gives the shell different rules ---------- */
// colours:  dark → mid → light ink for the ribs
// weight:   line thickness
// pull:     how strongly a rib returns to its place (high = heavy, rooted)
// damping:  how much movement is kept (high = floaty)
// push:     how hard ribs flee when you rush
// wave:     ripple size (water)
// breathe:  slow expansion and contraction (air)
// flicker:  trembling (fire)
// spin:     rotation speed (radians per second)
const ELEMENTS = {
  earth: { colours: ["#7a4a24", "#c98a3c", "#ecd29a"], weight: 1.0, pull: 0.10, damping: 0.75, push: 3, wave: 0, breathe: 0,    flicker: 0,   spin: 0.02 },
  water: { colours: ["#1f5f73", "#3f9fb0", "#bfe6e8"], weight: 0.9, pull: 0.04, damping: 0.88, push: 5, wave: 7, breathe: 0,    flicker: 0,   spin: 0.05 },
  air:   { colours: ["#6f5f92", "#c7b3d9", "#efe6f2"], weight: 0.7, pull: 0.02, damping: 0.94, push: 8, wave: 0, breathe: 0.03, flicker: 0,   spin: 0.08 },
  fire:  { colours: ["#a4240e", "#e0701c", "#f6c04a"], weight: 1.1, pull: 0.06, damping: 0.84, push: 7, wave: 0, breathe: 0,    flicker: 1.6, spin: 0.12 },
};


/* ---------- 3. STATE ---------- */
let element = "earth";
let calm = 0;              // calm seconds collected
let speed = 0;             // smoothed pointer speed
let gust = 0;              // 0–1, decays after G
let night = false;
let ribs = [];             // per-rib offset and velocity
let stars = [];            // night sky
let rotation = 0;
let lastStatus = "";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- 4. p5.js ---------- */
function setup() {
  const box = document.getElementById("shell");
  const c = createCanvas(box.clientWidth, box.clientHeight);
  c.parent("shell");
  for (let k = 0; k < SETTINGS.RIBS_MAX; k++) ribs.push({ ox: 0, oy: 0, vx: 0, vy: 0 });
  for (let i = 0; i < 70; i++) stars.push({ x: random(0, 1), y: random(0, 1), r: random(1, 2.6) });
  if (reduceMotion) { calm = SETTINGS.SECONDS_TO_GROW; noLoop(); }
}

function draw() {
  const E = ELEMENTS[element];
  const dt = min(deltaTime / 1000, 0.1);
  const t = millis() / 1000;
  clear();

  // RECIPROCITY: measure the visitor
  speed = lerp(speed, dist(mouseX, mouseY, pmouseX, pmouseY), 0.2);
  const rushing = speed > SETTINGS.SPEED_LIMIT || gust > 0.3;

  // TEMPORALITY: calm grows, rushing rewinds
  if (!reduceMotion) {
    calm += rushing ? -SETTINGS.REWIND_SPEED * dt : dt;
    calm = constrain(calm, 0, SETTINGS.SECONDS_TO_GROW);
    rotation += E.spin * dt;
  }
  const grown = calm / SETTINGS.SECONDS_TO_GROW;

  // Geometry of a logarithmic spiral: r = R · e^(b(θ − θmax))
  const cx = width / 2, cy = height / 2;
  const R = min(width, height) * 0.44;
  const thetaMax = SETTINGS.TURNS * TWO_PI;
  const thetaStart = 0.6 * TWO_PI;

  // Grow the shell's SIZE evenly: find the angle where the edge reaches that size
  const size = lerp(SETTINGS.START_SIZE, 1, grown);
  const thetaEdge = max(thetaStart, thetaMax + Math.log(size) / SETTINGS.GROWTH);
  const visible = 1 + floor((thetaEdge - thetaStart) / (thetaMax - thetaStart) * (SETTINGS.RIBS_MAX - 1));
  const breath = reduceMotion ? 1 : 1 + sin(t * 0.8) * E.breathe;
  const radius = (th) => R * breath * exp(SETTINGS.GROWTH * (th - thetaMax));
  const at = (th, r) => createVector(cx + cos(th + rotation) * r, cy + sin(th + rotation) * r);

  const c0 = color(E.colours[0]), c1 = color(E.colours[1]), c2 = color(E.colours[2]);

  // TEMPORALITY: at night, stars appear behind the shell
  if (night) {
    noStroke();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      fill(255, 255, 255, 120 + 100 * sin(t * 1.5 + i));
      circle(s.x * width, s.y * height, s.r);
    }
    noFill();
  }
  noFill();

  // Ribs, drawn from the centre outwards
  for (let k = 0; k < visible; k++) {
    const th = lerp(thetaStart, thetaMax, k / (SETTINGS.RIBS_MAX - 1));
    const outer = at(th, radius(th));
    const inner = at(th, radius(th - TWO_PI));
    const rib = ribs[k];

    // Scatter when rushing; spring back otherwise
    if (!reduceMotion) {
      const mx = (outer.x + inner.x) / 2, my = (outer.y + inner.y) / 2;
      if (speed > SETTINGS.SPEED_LIMIT) {
        const d = dist(mouseX, mouseY, mx, my);
        if (d < SETTINGS.SCATTER_RADIUS && d > 0.01) {
          const f = E.push * (1 - d / SETTINGS.SCATTER_RADIUS);
          rib.vx += ((mx - mouseX) / d) * f;
          rib.vy += ((my - mouseY) / d) * f;
        }
      }
      if (gust > 0.01) {
        rib.vx += (mx - cx) / R * gust * E.push * random(0.2, 1);
        rib.vy += (my - cy) / R * gust * E.push * random(0.2, 1);
      }
      rib.vx = (rib.vx - rib.ox * E.pull) * E.damping;
      rib.vy = (rib.vy - rib.oy * E.pull) * E.damping;
      rib.ox += rib.vx;
      rib.oy += rib.vy;
    }

    // Curved rib from the inner whorl to the outer edge
    const len = p5.Vector.dist(inner, outer);
    const nx = -(outer.y - inner.y) / (len || 1), ny = (outer.x - inner.x) / (len || 1);
    let bend = len * 0.18;
    if (E.wave && !reduceMotion) bend += sin(t * 2 + k * 0.25) * E.wave;
    const jit = reduceMotion ? 0 : E.flicker;
    const qx = (inner.x + outer.x) / 2 + nx * bend + rib.ox;
    const qy = (inner.y + outer.y) / 2 + ny * bend + rib.oy;

    const shade = noise(k * 0.09);
    const col = shade < 0.5 ? lerpColor(c0, c1, shade * 2) : lerpColor(c1, c2, (shade - 0.5) * 2);
    if (jit) col.setAlpha(random(140, 255));
    stroke(col);
    strokeWeight(map(radius(th), 0, R, 0.3, 2.4) * E.weight);
    beginShape();
    vertex(inner.x + rib.ox * 0.3 + random(-jit, jit), inner.y + rib.oy * 0.3 + random(-jit, jit));
    quadraticVertex(qx, qy, outer.x + rib.ox + random(-jit, jit), outer.y + rib.oy + random(-jit, jit));
    endShape();
  }

  // Suture line: the spiral outline up to the newest rib
  const thetaNow = lerp(thetaStart, thetaMax, (visible - 1) / (SETTINGS.RIBS_MAX - 1));
  stroke(236, 220, 190, 200);
  strokeWeight(1.2);
  beginShape();
  for (let th = 0.2; th <= thetaNow; th += 0.05) {
    const p = at(th, radius(th));
    vertex(p.x, p.y);
  }
  endShape();

  gust *= 0.9;
  updateStatus(grown, rushing);
}

function windowResized() {
  const box = document.getElementById("shell");
  resizeCanvas(box.clientWidth, box.clientHeight);
  if (reduceMotion) redraw();
}

function keyPressed() {
  // Keyboard alternative: 1–4 choose an element, G sends a gust (= rushing)
  const keys = { "1": "earth", "2": "water", "3": "air", "4": "fire" };
  if (keys[key]) { chooseElement(keys[key]); return false; }
  if (key === "g" || key === "G") { gust = SETTINGS.GUST_STRENGTH; return false; }
}


/* ---------- 5. NIGHT ---------- */
function checkNight() {
  // To test: add ?hour=22 to the address
  const param = new URLSearchParams(location.search).get("hour");
  const hour = param !== null ? Number(param) : new Date().getHours();
  night = hour >= SETTINGS.NIGHT_FROM || hour < SETTINGS.NIGHT_UNTIL;
  document.body.classList.toggle("night", night);
}


/* ---------- 6. PAGE ---------- */
function chooseElement(name) {
  element = name;
  document.body.dataset.element = name;
  document.querySelectorAll(".elements button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.element === name ? "true" : "false"));
  if (reduceMotion && window.redraw) redraw();
}

function updateStatus(grown, rushing) {
  let text;
  if (rushing && grown < 0.98) text = "Too fast. The shell is coming apart.";
  else if (grown >= 0.98) text = "Fully grown. Thank you for slowing down.";
  else if (grown < 0.05) text = "A shell, waiting for your patience.";
  else text = `Growing: ${floor(grown * 10) * 10}%`;

  document.getElementById("meter-fill").style.width = `${grown * 100}%`;
  document.documentElement.style.setProperty("--grown", grown);
  if (text !== lastStatus) {               // don't flood screen readers
    document.getElementById("status").textContent = text;
    lastStatus = text;
  }
}

function connectPage() {
  document.querySelectorAll(".elements button").forEach((b) =>
    b.addEventListener("click", () => chooseElement(b.dataset.element)));

  // Phone menu
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", menu.classList.toggle("open"));
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // Project cards appear one by one
  const cards = [...document.querySelectorAll(".card")];
  const cardWatch = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = cards.indexOf(e.target);
      setTimeout(() => e.target.classList.add("shown"), reduceMotion ? 0 : i * SETTINGS.CARD_DELAY_MS);
      cardWatch.unobserve(e.target);
    });
  }, { threshold: 0.2 });
  cards.forEach((c) => cardWatch.observe(c));

  // The cat in the footer wakes up when Contact is on screen
  new IntersectionObserver((entries) => {
    document.body.classList.toggle("cat-awake", entries[0].isIntersecting);
  }, { threshold: 0.3 }).observe(document.getElementById("contact"));
}

// The page works even if p5.js fails to load: menu, cards, cat and night mode don't need it.
document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded", () => { checkNight(); connectPage(); });
