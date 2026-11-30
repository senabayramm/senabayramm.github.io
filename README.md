# Sena Bayram · Sarmal

Doğanın dört elementiyle açılan, acele edince dağılan bir sarmal: kişisel sitem.

**Canlı site:** https://senabayramm.github.io/

## Etkileşim vaadi

> Sena'yı tanımak bir sarmal gibidir: acele edersen dağılır, sakin kalırsan açılır.

Hero'da ayçiçeği deseninde (altın açı, 137,5°) dizilmiş bir sarmal var. Ziyaretçi imleci ya da parmağını hızlı oynatırsa noktalar kaçar ve sarmal geri sarılır. Sakin kalırsa sarmal büyür. %60'ı açılınca ortada kıvrılıp uyuyan bir kedi belirir. Ziyaretçi sarmalın elementini (hava, su, toprak, ateş) seçebilir. Sayfayı kaydırdıkça her bölüm kendi elementine geçer: Hakkımda toprak, Projeler ateş, Spor & Video su, İletişim hava. İletişim bölümüne gelince kedi uyanır.

## Öncüller

| Öncül | Davranışta | Kodda (`assets/sarmal.js`) |
|---|---|---|
| Karşılıklılık (Reciprocity) | Site ziyaretçinin hızını fark eder; hızlıysa noktalar kaçar, yavaşsa toplanır. | `hizOrt`, `AYAR.HIZ_ESIGI`, `AYAR.KACIS_YARICAP` |
| Zamansallık (Temporality) | Sakin geçen süre sarmalı büyütür; kedi zamanla belirir; 19:00–06:00 arası gece modu. | `sakinlik`, `AYAR.TAM_ACILMA_SN`, `AYAR.KEDI_ESIGI`, `geceyiKontrolEt()` |

Birbirlerine bağlılar: sakinlik zamanı ilerletir, acele zamanı geri sarar (`AYAR.GERI_SARMA_HIZI`).

## Kütüphaneler

- **p5.js 1.9.4** (CDN, jsDelivr). Interaction Atlas'ta başladığım küme: **[KÜMENİN ADINI YAZ]**.
- Değerlendirip kullanmadığım: **Three.js**, çünkü sarmal düz bir yüzeyde daha net okunuyor; 3B hem ağır hem de canlı değişiklikte bulmam zor olurdu. *(Kendi gerekçenle güncelle.)*

## Erişilebilirlik

- Klavye: `1` hava, `2` su, `3` toprak, `4` ateş; `Boşluk` rüzgâr (acele). Element düğmeleri Tab ile seçilebilir.
- İçerik etkileşimsiz okunabilir; seçili element yalnızca renkle değil, kalın çerçeve ve alt çizgiyle de belirtilir.
- `prefers-reduced-motion` açıksa sarmal hareketsiz ve baştan açık çizilir.
- Gece modunu test etmek için: `https://senabayramm.github.io/?saat=22`

## Projeler

- [Chrono Swarm](https://senabayramm.github.io/interaktif/): sürü hâlinde hareket eden seslerle dijital bir müzik uygulaması.

## Kaynaklar

- p5.js: https://p5js.org/ (LGPL-2.1)
- NMED 3203 Interactive Media Applications lab.: öncüller ve okumalar
- Hallnäs, L. & Redström, J. (2001). Slow Technology.
- Dubberly, H., Pangaro, P. & Haque, U. (2009). What is interaction?
- Sarmal, kedi ve Chrono Swarm küçük resmi kodla çizildi.

## Yapay zekâ notu

**[KENDİN YAZ]** Hangi araçları ne için kullandığını yaz. Örnek: "Claude'u kod iskeleti ve rehberin çevirisi için kullandım." Bir de reddettiğin ya da düzelttiğin bir öneri ekle. Örnek: "Önerilen bir ayarı değiştirdim, çünkü…"
