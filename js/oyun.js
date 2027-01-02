// Zar Ustası'nın kuralları. Ekrandan bağımsızdır, tarayıcıda ve Node'da çalışır.
export const YUZ_SAYISI = 6;
export const TOPLAM_PUAN = 21;
export const EN_COK_YUZ = 9;
export const HEDEF_PUAN = 5;

export const topla = (zar) => zar.reduce((a, b) => a + b, 0);

export function gecerliMi(zar) {
  return Array.isArray(zar) && zar.length === YUZ_SAYISI
    && zar.every((y) => Number.isInteger(y) && y >= 0 && y <= EN_COK_YUZ)
    && topla(zar) === TOPLAM_PUAN;
}

/** 36 eşit olasılıklı sonucu sayar: kazanma, beraberlik, kaybetme. */
export function karsilastir(benim, rakip) {
  const s = { kazan: 0, berabere: 0, kaybet: 0 };
  for (const a of benim) for (const b of rakip) {
    if (a > b) s.kazan++; else if (a < b) s.kaybet++; else s.berabere++;
  }
  return s;
}

/** Satırlar benim yüzlerim, sütunlar rakibin yüzleri: 1 kazanç, 0 beraberlik, -1 kayıp. */
export const tablo = (benim, rakip) => benim.map((a) => rakip.map((b) => Math.sign(a - b)));

/** Plan başarılı mı? Zarın şansına değil, 36 sonuca bakılır. */
export const ustunMu = (benim, rakip) => {
  const s = karsilastir(benim, rakip);
  return s.kazan > s.kaybet;
};

/** Bütün geçerli zarlar. Yüz sırası sonucu değiştirmediği için küçükten büyüğe dizilir. */
export function tumZarlar() {
  const sonuc = [];
  const kur = (zar, enAz, kalan) => {
    if (zar.length === YUZ_SAYISI) { if (kalan === 0) sonuc.push(zar); return; }
    for (let y = enAz; y <= EN_COK_YUZ && y <= kalan; y++) kur([...zar, y], y, kalan - y);
  };
  kur([], 0, TOPLAM_PUAN);
  return sonuc;
}

/** Rakibe karşı en büyük farkı veren zar. İpucu ve denetim için kullanılır. */
export function enIyiZar(rakip) {
  let iyi = null, fark = -Infinity;
  for (const z of tumZarlar()) {
    const s = karsilastir(z, rakip);
    if (s.kazan - s.kaybet > fark) { fark = s.kazan - s.kaybet; iyi = z; }
  }
  return { zar: iyi, fark };
}

/** Yıldız: 1 üstün plan, 2 en iyi farkın en az yarısı, 3 en iyi fark. */
export function yildiz(benim, rakip) {
  const s = karsilastir(benim, rakip);
  const fark = s.kazan - s.kaybet;
  if (fark <= 0) return 0;
  const enIyi = enIyiZar(rakip).fark;
  if (fark === enIyi) return 3;
  return fark * 2 >= enIyi ? 2 : 1;
}

/** Tek atış. rastgele: [0,1) döndüren işlev, testte sabitlenebilir. */
export function at(benim, rakip, rastgele = Math.random) {
  const benimSira = Math.floor(rastgele() * YUZ_SAYISI);
  const rakipSira = Math.floor(rastgele() * YUZ_SAYISI);
  return { benimSira, rakipSira, sonuc: Math.sign(benim[benimSira] - rakip[rakipSira]) };
}

/** Puan toplamını korur. Sadece yüzlerin sırasını değiştiren aktarımları atlar. */
export function puanTasimalari(zar) {
  if (!gecerliMi(zar)) return [];
  const imza = (z) => [...z].sort((a, b) => a - b).join(',');
  const gorulen = new Set([imza(zar)]);
  const secenekler = [];
  for (const veren of zar.keys()) for (const alan of zar.keys()) {
    if (veren === alan || !zar[veren] || zar[alan] === EN_COK_YUZ) continue;
    const yeni = [...zar];
    yeni[veren]--;
    yeni[alan]++;
    const anahtar = imza(yeni);
    if (gorulen.has(anahtar)) continue;
    gorulen.add(anahtar);
    secenekler.push({ veren, alan, yeni });
  }
  return secenekler;
}
