// Çeviri çalışma zamanı. Sözlükler js/dil-<kod>.js dosyalarındadır.
import { TOPLAM_PUAN, EN_COK_YUZ, HEDEF_PUAN, YUZ_SAYISI } from './oyun.js';
import { dilBilgisi } from './diller.js';

// Kurallardan gelen sayılar. Metinlerde {toplam}, {enCok}, {hedef} ve {sonuc} olarak geçer.
const SABIT = { toplam: TOPLAM_PUAN, enCok: EN_COK_YUZ, hedef: HEDEF_PUAN, sonuc: YUZ_SAYISI ** 2 };
let dil = { kod: null, sozluk: {}, cogul: null, sayici: null, ara: ' ' };

export function kur(kod, sozluk) {
  const b = dilBilgisi(kod);
  dil = { kod, sozluk, cogul: new Intl.PluralRules(kod), sayici: new Intl.NumberFormat(b?.sayi ?? kod, { useGrouping: false }), ara: b?.bosluksuz ? '' : ' ' };
}
export const aktifDil = () => dil.kod;
export const sayi = (n) => dil.sayici.format(n);
/** Satır kırma işaretlerini atar. Sekme başlığı gibi düz metin isteyen yerler için. */
export const duz = (s) => s.replace(/[\u00AD\u200B]/g, '');
export const kacis = (s) => String(s).replace(/[&<>"']/g, (h) => `&#${h.charCodeAt(0)};`);

const doldur = (v, d) => v.replace(/\{(\w+)\}/g, (tum, ad) => {
  const x = d[ad] ?? SABIT[ad] ?? (ad === 'oyun' ? duz(dil.sozluk['oyun.ad'] ?? '') : undefined);
  return x === undefined ? tum : typeof x === 'number' ? sayi(x) : x;
});
/** Anahtarın metnini verir. Çoğul metin {n} sayısına göre seçilir. Sayılar dile göre yazılır. */
export function m(anahtar, d = {}) {
  let v = dil.sozluk[anahtar];
  if (v && typeof v === 'object' && !Array.isArray(v)) v = v[dil.cogul.select(d.n)] ?? v.other;
  return typeof v === 'string' ? doldur(v, d) : anahtar;
}
/** HTML içine yazılacak metin. */
export const mk = (anahtar, d) => kacis(m(anahtar, d));
/** Liste değerli anahtar: rakip adları, kural adımları. */
export const ml = (anahtar, d = {}) => (Array.isArray(dil.sozluk[anahtar]) ? dil.sozluk[anahtar].map((s) => doldur(s, d)) : []);
/** Cümleleri dilin kuralına göre birleştirir. */
export const cumle = (...parca) => parca.filter(Boolean).join(dil.ara);
