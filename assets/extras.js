/* =========================================================
   EXTRAS — buttons around the site
   Works without p5.js. Uses `gust`, `calm` and `night`
   from shell.js when it is loaded.
   ========================================================= */

const EXTRAS = {
  MAX_FLOWERS: 14,        // sunflowers the hero garden can hold
  GRASS_BLADES: 90,       // blades in each grass strip
  LEAVES_PER_SHAKE: 14,   // leaves that fall when you shake the tree
  STONES_MAX: 60,         // stones the rep spiral can hold
};

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

/* ---------- Grass: built from blades so each one can sway ---------- */
function growGrass(strip) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 1000 80");
  svg.setAttribute("preserveAspectRatio", "none");
  const greens = ["#3f6b2f", "#4f7d34", "#5e8f3a", "#6f9e45", "#86b04f"];
  for (let i = 0; i < EXTRAS.GRASS_BLADES; i++) {
    const x = (i / EXTRAS.GRASS_BLADES) * 1000 + Math.random() * 8;
    const h = 30 + Math.random() * 48;
    const lean = (Math.random() - 0.5) * 22;
    const blade = document.createElementNS(ns, "path");
    blade.setAttribute("d", `M${x - 5} 80 Q${x + lean * 0.4} ${80 - h * 0.6} ${x + lean} ${80 - h} Q${x + 2} ${80 - h * 0.5} ${x + 5} 80Z`);
    blade.setAttribute("fill", greens[i % greens.length]);
    blade.style.animationDelay = `${-Math.random() * 4}s`;
    blade.classList.add("blade");
    svg.appendChild(blade);
  }
  strip.appendChild(svg);
}
document.querySelectorAll(".grass").forEach(growGrass);

/* ---------- Hero buttons ---------- */
$("btn-gust").addEventListener("click", () => {
  if (typeof gust !== "undefined") gust = 1;
});

$("btn-plant").addEventListener("click", () => {
  const garden = $("garden");
  const flowers = garden.querySelectorAll(".flower");
  if (flowers.length >= EXTRAS.MAX_FLOWERS) flowers[0].remove();
  const f = document.createElement("div");
  f.className = "flower";
  f.style.left = `${4 + Math.random() * 90}%`;
  f.style.setProperty("--h", `${18 + Math.random() * 28}px`);
  f.innerHTML = '<span class="stem"></span><img src="assets/sunflower.svg" alt="">';
  garden.appendChild(f);
});

$("btn-night").addEventListener("click", (e) => {
  const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
  e.currentTarget.setAttribute("aria-pressed", on);
  if (typeof night !== "undefined") night = on;
  document.body.classList.toggle("night", on);
});

$("btn-reset").addEventListener("click", () => {
  if (typeof calm !== "undefined") calm = 0;
  $("garden").querySelectorAll(".flower").forEach((f) => f.remove());
});

/* ---------- Fitness: every rep lays a stone in a spiral ---------- */
let reps = 0;
const stoneColours = ["#8c3b2e", "#c9a26b", "#5c6b73", "#d8cbb5", "#7a5c48", "#a8432f", "#9aa8a0", "#e2b768"];

function layStone(n) {
  const ns = "http://www.w3.org/2000/svg";
  // Walk along an Archimedean spiral so stones sit evenly, one after another
  let t = 0;
  for (let i = 0; i < n; i++) t += 14 / (10 + 3.8 * t);
  const r = 10 + 3.8 * t;                        // distance from the centre
  const s = document.createElementNS(ns, "ellipse");
  s.setAttribute("cx", (100 + r * Math.cos(t)).toFixed(1));
  s.setAttribute("cy", (100 + r * Math.sin(t)).toFixed(1));
  s.setAttribute("rx", 6.5); s.setAttribute("ry", 4.8);
  s.setAttribute("fill", stoneColours[n % stoneColours.length]);
  s.setAttribute("stroke", "#2a211a");
  s.classList.add("stone");
  $("rep-spiral").appendChild(s);
}

$("btn-lift").addEventListener("click", () => {
  reps++;
  $("rep-count").textContent = reps;
  if (reps <= EXTRAS.STONES_MAX) layStone(reps - 1);
  const d = $("dumbbell");
  d.classList.remove("lift"); void d.offsetWidth; d.classList.add("lift");
  const notes = { 1: "First stone down.", 10: "Ten reps. The spiral is taking shape.", 25: "Twenty-five. Steady wins.", 50: "Fifty! That's a whole spiral." };
  if (notes[reps]) $("rep-note").textContent = notes[reps];
});

$("btn-rest").addEventListener("click", () => {
  reps = 0;
  $("rep-count").textContent = 0;
  $("rep-spiral").innerHTML = "";
  $("rep-note").textContent = "Rested. Every rep lays a stone in the spiral.";
});

/* ---------- Projects: filter by premise ---------- */
document.querySelectorAll(".filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    document.querySelectorAll(".filters button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
    document.querySelectorAll(".card").forEach((c) => {
      c.hidden = f !== "all" && !c.dataset.premise.split(" ").includes(f);
    });
  });
});

/* ---------- Contact: shake the tree, pet the cat ---------- */
$("btn-shake").addEventListener("click", () => {
  const tree = $("tree");
  tree.classList.remove("shake"); void tree.getBoundingClientRect(); tree.classList.add("shake");
  if (still) return;
  const scene = tree.parentElement;
  const leafColours = ["#5e8f3a", "#86b04f", "#e0701c", "#e3a24a"];
  for (let i = 0; i < EXTRAS.LEAVES_PER_SHAKE; i++) {
    const leaf = document.createElement("span");
    leaf.className = "leaf";
    leaf.style.left = `${15 + Math.random() * 55}%`;
    leaf.style.top = `${10 + Math.random() * 30}%`;
    leaf.style.background = leafColours[i % leafColours.length];
    leaf.style.animationDelay = `${Math.random() * 0.6}s`;
    leaf.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`);
    scene.appendChild(leaf);
    leaf.addEventListener("animationend", () => leaf.remove());
  }
});

$("btn-cat").addEventListener("click", () => {
  document.body.classList.add("cat-awake");
  const lines = ["mrrp?", "purr…", "five more minutes", "meow!"];
  const b = $("bubble");
  b.textContent = lines[Math.floor(Math.random() * lines.length)];
  b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
});

// Keep the Night sky button in step with the clock (shell.js sets the night class on load)
window.addEventListener("load", () => {
  $("btn-night").setAttribute("aria-pressed", document.body.classList.contains("night"));
});
