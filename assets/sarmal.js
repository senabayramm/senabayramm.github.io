/* =========================================================
   SARMAL · Sena Bayram
   Vaat: Acele edersen dağılır, sakin kalırsan açılır.

   Öncül 1 · KARŞILIKLILIK (Reciprocity): site ziyaretçinin
     hızını fark eder ve cevap verir (hızlıysan noktalar kaçar).
   Öncül 2 · ZAMANSALLIK (Temporality): sakin geçen süre
     sarmalı büyütür; yeterince sakin kalırsan kedi belirir;
     gece saatlerinde site "gece" hâline geçer.
   İkisi birbirine bağlı: sakinlik (Reciprocity) zamanı
   ilerletir, acele (Reciprocity) zamanı geri sarar.

   Kütüphane: p5.js (çizim + fare/dokunma + zaman)
   ========================================================= */


/* ---------- 1. AYARLAR: canlı değişiklikte buraya bak ---------- */
const AYAR = {
  ALTIN_ACI: 137.508,     // derece. Ayçiçeği açısı. Değiştirirsen desen bozulur.
  BASLANGIC_NOKTA: 40,    // açılışta görünen nokta sayısı
  MAKS_NOKTA: 700,        // sarmal tam açıldığında nokta sayısı
  TAM_ACILMA_SN: 30,      // kaç saniye sakin kalınca sarmal tamamen açılır
  GERI_SARMA_HIZI: 3,     // acele edince her saniye kaç saniye geri gider
  HIZ_ESIGI: 14,          // piksel/kare. Bunun üstü "acele" sayılır
  KACIS_YARICAP: 160,     // imlecin kaç piksel çevresindeki noktalar kaçar
  KEDI_ESIGI: 0.6,        // sarmalın %60'ı açılınca kedi belirir
  GECE_BASLANGIC: 19,     // saat 19:00'dan…
  GECE_BITIS: 6,          // …06:00'ya kadar gece modu
  KART_GECIKME_MS: 250,   // proje kartları arasındaki açılma gecikmesi
  RUZGAR_GUCU: 1,         // Boşluk tuşuyla esen rüzgârın gücü
};

/* ---------- 2. ELEMENTLER: her biri sarmala farklı kurallar verir ---------- */
// cekim:    noktanın yerine dönme isteği (yüksek = ağır, köklü)
// surtunme: hızın ne kadarı korunur (yüksek = uçuşkan)
// kacis:    acele edince ne kadar sert kaçar
// salinim:  dalga genliği (piksel)
// titreme:  kıvılcım titremesi (piksel)
// donme:    sarmalın kendi etrafında dönme hızı
// iz:       arka planın silinme gücü (düşük = uzun iz bırakır)
const ELEMENTLER = {
  hava:   { ad: "Hava",   renkler: ["#5b8fd9", "#a9c6f0"], cekim: 0.02, surtunme: 0.94, kacis: 9, salinim: 0,  titreme: 0,   donme: 0.0015, iz: 70 },
  su:     { ad: "Su",     renkler: ["#1f8a9e", "#4fc3d0"], cekim: 0.03, surtunme: 0.90, kacis: 5, salinim: 10, titreme: 0,   donme: 0.0008, iz: 35 },
  toprak: { ad: "Toprak", renkler: ["#6b8e3a", "#9c6b3c"], cekim: 0.12, surtunme: 0.70, kacis: 2, salinim: 0,  titreme: 0,   donme: 0.0002, iz: 120 },
  ates:   { ad: "Ateş",   renkler: ["#e2572b", "#f2a93b"], cekim: 0.05, surtunme: 0.85, kacis: 7, salinim: 0,  titreme: 1.8, donme: 0.003,  iz: 90 },
};


/* ---------- 3. DURUM ---------- */
let sakinlik = 0;            // saniye cinsinden biriken sakin zaman
let hizOrt = 0;              // imlecin yumuşatılmış hızı
let ruzgar = 0;              // Boşluk tuşu ile esen rüzgâr (0–1)
let heroElementi = "hava";   // ziyaretçinin hero'da seçtiği element
let aktifElement = "hava";   // şu an ekranda olan bölümün elementi
let kediUyanik = false;      // iletişim bölümüne gelince kedi uyanır
let gece = false;
let noktalar = [];
let sonDurumYazisi = "";
const hareketAzalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- 4. p5.js ---------- */
function setup() {
  const tuval = createCanvas(windowWidth, windowHeight);
  tuval.parent("sarmal");
  geceyiKontrolEt();
  for (let i = 0; i < AYAR.MAKS_NOKTA; i++) {
    noktalar.push({ x: width / 2, y: height / 2, vx: 0, vy: 0 });
  }
  if (hareketAzalt) {
    // Hareket istemeyenler için: sarmal baştan açık ve sabit
    sakinlik = AYAR.TAM_ACILMA_SN;
    noLoop();
  }
  arayuzuBagla();
}

function draw() {
  const E = ELEMENTLER[aktifElement];
  const dt = min(deltaTime / 1000, 0.1);

  // Arka plan (iz efekti için yarı saydam)
  const zemin = color(gece ? "#0b0d1a" : "#f3efe6");
  zemin.setAlpha(hareketAzalt ? 255 : E.iz);
  background(zemin);

  // KARŞILIKLILIK: ziyaretçinin hızını ölç
  const anlikHiz = dist(mouseX, mouseY, pmouseX, pmouseY);
  hizOrt = lerp(hizOrt, anlikHiz, 0.2);
  const acele = hizOrt > AYAR.HIZ_ESIGI || ruzgar > 0.3;

  // ZAMANSALLIK: sakinlik zamanı biriktirir, acele geri sarar
  if (!hareketAzalt) {
    sakinlik += acele ? -AYAR.GERI_SARMA_HIZI * dt : dt;
    sakinlik = constrain(sakinlik, 0, AYAR.TAM_ACILMA_SN);
  }
  const oran = sakinlik / AYAR.TAM_ACILMA_SN;
  const gorunen = floor(lerp(AYAR.BASLANGIC_NOKTA, AYAR.MAKS_NOKTA, oran));

  // Sarmalın merkezi ve ölçeği
  const genis = width > 820;
  const cx = genis ? width * 0.66 : width / 2;
  const cy = genis ? height * 0.48 : height * 0.38;
  const olcek = (min(width, height) * (genis ? 0.42 : 0.4)) / sqrt(AYAR.MAKS_NOKTA);

  const t = millis() / 1000;
  const renk1 = color(E.renkler[0]);
  const renk2 = color(E.renkler[1]);
  noStroke();

  for (let i = 0; i < AYAR.MAKS_NOKTA; i++) {
    const p = noktalar[i];
    if (i >= gorunen) { p.x = cx; p.y = cy; p.vx = 0; p.vy = 0; continue; }

    // Altın açı ile sarmal: i. nokta, i × 137.5° döner ve √i kadar uzaklaşır
    const aci = i * radians(AYAR.ALTIN_ACI) + t * E.donme * 60;
    let r = olcek * sqrt(i);
    if (E.salinim && !hareketAzalt) r += sin(t * 2 + i * 0.15) * E.salinim;
    const hx = cx + cos(aci) * r;
    const hy = cy + sin(aci) * r;

    if (hareketAzalt) {
      p.x = hx; p.y = hy;
    } else {
      // Yay: nokta yerine dönmek ister
      let ax = (hx - p.x) * E.cekim;
      let ay = (hy - p.y) * E.cekim;

      // Acele: imlece yakın noktalar kaçar
      if (hizOrt > AYAR.HIZ_ESIGI) {
        const d = dist(mouseX, mouseY, p.x, p.y);
        if (d < AYAR.KACIS_YARICAP && d > 0.01) {
          const guc = E.kacis * (1 - d / AYAR.KACIS_YARICAP);
          ax += ((p.x - mouseX) / d) * guc;
          ay += ((p.y - mouseY) / d) * guc;
        }
      }
      // Rüzgâr: merkezden dışarı savurur
      if (ruzgar > 0.01 && r > 0) {
        ax += ((p.x - cx) / r) * ruzgar * E.kacis * 0.6;
        ay += ((p.y - cy) / r) * ruzgar * E.kacis * 0.6;
      }

      p.vx = (p.vx + ax) * E.surtunme;
      p.vy = (p.vy + ay) * E.surtunme;
      p.x += p.vx;
      p.y += p.vy;
    }

    // Çizim
    const titre = hareketAzalt ? 0 : E.titreme;
    let boyut = map(i, 0, AYAR.MAKS_NOKTA, 2, 7);
    if (titre) boyut *= random(0.6, 1.4);
    fill(lerpColor(renk1, renk2, i / max(gorunen, 1)));
    circle(p.x + random(-titre, titre), p.y + random(-titre, titre), boyut);
  }

  // Kedi: yeterince sakin kalınca sarmalın ortasında kıvrılır
  if (oran >= AYAR.KEDI_ESIGI) {
    const gorunurluk = map(oran, AYAR.KEDI_ESIGI, 1, 0, 255, true);
    kediCiz(cx, cy, olcek * 9, gorunurluk);
  }

  ruzgar *= 0.92;
  durumuGuncelle(oran, acele);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (hareketAzalt) redraw();
}

function keyPressed() {
  // Klavye alternatifi: 1–4 element seçer
  const tuslar = { "1": "hava", "2": "su", "3": "toprak", "4": "ates" };
  if (tuslar[key]) { elementSec(tuslar[key]); return false; }
  // Boşluk: rüzgâr (sadece hero görünürken, yoksa sayfayı kaydırsın)
  if (key === " " && window.scrollY < window.innerHeight * 0.5 &&
      document.activeElement.tagName !== "BUTTON") {
    ruzgar = AYAR.RUZGAR_GUCU;
    return false;
  }
}


/* ---------- 5. KEDİ ---------- */
function kediCiz(x, y, b, alfa) {
  // b = boyut. Kıvrılmış uyuyan kedi: gövde, baş, kulaklar, kuyruk.
  push();
  translate(x, y);
  const c = color(gece ? "#ece8f5" : "#1d1b22");
  c.setAlpha(alfa);
  fill(c); noStroke();
  ellipse(0, 0, b * 1.3, b * 0.85);                        // gövde
  circle(-b * 0.5, -b * 0.18, b * 0.55);                   // baş
  triangle(-b * 0.72, -b * 0.35, -b * 0.62, -b * 0.62, -b * 0.5, -b * 0.42); // kulak
  triangle(-b * 0.45, -b * 0.43, -b * 0.32, -b * 0.62, -b * 0.28, -b * 0.36); // kulak
  noFill(); stroke(c); strokeWeight(b * 0.12); strokeCap(ROUND);
  arc(0, b * 0.05, b * 1.5, b * 1.05, radians(-10), radians(160)); // kuyruk sarmalı
  // Gözler: uykuda çizgi, uyanıkken nokta
  const goz = color(gece ? "#0b0d1a" : "#f3efe6");
  goz.setAlpha(alfa);
  stroke(goz); strokeWeight(b * 0.04);
  if (kediUyanik) {
    noStroke(); fill(goz);
    circle(-b * 0.62, -b * 0.2, b * 0.08);
    circle(-b * 0.42, -b * 0.2, b * 0.08);
  } else {
    arc(-b * 0.62, -b * 0.2, b * 0.12, b * 0.08, 0, PI);
    arc(-b * 0.42, -b * 0.2, b * 0.12, b * 0.08, 0, PI);
  }
  pop();
}


/* ---------- 6. GECE ---------- */
function geceyiKontrolEt() {
  // Test için: adresin sonuna ?saat=22 yazarsan gece modunu görürsün
  const param = new URLSearchParams(location.search).get("saat");
  const saat = param !== null ? Number(param) : new Date().getHours();
  gece = saat >= AYAR.GECE_BASLANGIC || saat < AYAR.GECE_BITIS;
  document.body.classList.toggle("gece", gece);
}


/* ---------- 7. SAYFA İLE BAĞLANTI ---------- */
function elementSec(ad) {
  heroElementi = ad;
  document.querySelectorAll(".elementler button").forEach((d) =>
    d.setAttribute("aria-pressed", d.dataset.sec === ad ? "true" : "false"));
  // Hero görünüyorsa hemen değiş
  if (window.scrollY < window.innerHeight * 0.5) elementiUygula(ad);
}

function elementiUygula(ad) {
  aktifElement = ad;
  document.body.dataset.element = ad;
  if (hareketAzalt) redraw();
}

function durumuGuncelle(oran, acele) {
  let yazi;
  if (acele && oran < 0.95) yazi = "Çok hızlısın, sarmal dağılıyor 🌪️";
  else if (oran >= AYAR.KEDI_ESIGI) yazi = `Sarmal %${floor(oran * 10) * 10} açıldı · ortada bir kedi kıvrılıp uyudu 🐈‍⬛`;
  else if (oran < 0.05) yazi = "Sarmal yeni açılıyor…";
  else yazi = `Sarmal %${floor(oran * 10) * 10} açıldı`;

  document.getElementById("cubuk-dolu").style.width = `${oran * 100}%`;
  if (yazi !== sonDurumYazisi) {          // ekran okuyucuyu boğmamak için
    document.getElementById("durum").textContent = yazi;
    sonDurumYazisi = yazi;
  }
}

function arayuzuBagla() {
  // Element düğmeleri
  document.querySelectorAll(".elementler button").forEach((d) =>
    d.addEventListener("click", () => elementSec(d.dataset.sec)));

  // Telefon menüsü
  const menuDugme = document.querySelector(".menu-dugme");
  const menu = document.getElementById("menu");
  menuDugme.addEventListener("click", () => {
    const acik = menu.classList.toggle("acik");
    menuDugme.setAttribute("aria-expanded", acik);
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    menu.classList.remove("acik");
    menuDugme.setAttribute("aria-expanded", "false");
  }));

  // Kaydırdıkça bölümün elementine geç
  const bolumGozcusu = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => {
      if (!g.isIntersecting) return;
      const el = g.target.dataset.element;
      elementiUygula(el === "secili" ? heroElementi : el);
      kediUyanik = g.target.id === "iletisim";
      if (hareketAzalt) redraw();
    });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-element]").forEach((b) => {
    if (b.tagName !== "BODY") bolumGozcusu.observe(b);
  });

  // Proje kartları: sırayla, gecikmeli açılır
  const kartGozcusu = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => {
      if (!g.isIntersecting) return;
      const sira = [...document.querySelectorAll(".kart")].indexOf(g.target);
      setTimeout(() => g.target.classList.add("acik"), hareketAzalt ? 0 : sira * AYAR.KART_GECIKME_MS);
      kartGozcusu.unobserve(g.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll(".kart").forEach((k) => kartGozcusu.observe(k));
}
