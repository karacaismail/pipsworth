// İlerleme yalnız bu cihazda durur. Depo kapalıysa oyun bellekte sürer.
import { YUZ_SAYISI, TOPLAM_PUAN, EN_COK_YUZ, topla } from './oyun.js';
import { RAKIPLER } from './rakipler.js';

const ANAHTAR = 'zar-ustasi';
const bosZar = () => Array(YUZ_SAYISI).fill(0);
const bosVeri = () => ({ yildiz: Array(RAKIPLER.length).fill(0), taslak: {}, yedek: null });

const taslakMi = (z) => Array.isArray(z) && z.length === YUZ_SAYISI
  && z.every((y) => Number.isInteger(y) && y >= 0 && y <= EN_COK_YUZ) && topla(z) <= TOPLAM_PUAN;

function temizle(ham, yedekli = true) {
  const v = bosVeri();
  if (!ham || typeof ham !== 'object') return v;
  if (Array.isArray(ham.yildiz)) v.yildiz = v.yildiz.map((_, i) => ([1, 2, 3].includes(ham.yildiz[i]) ? ham.yildiz[i] : 0));
  for (const i of RAKIPLER.keys()) if (taslakMi(ham.taslak?.[i])) v.taslak[i] = ham.taslak[i];
  if (yedekli && ham.yedek) v.yedek = temizle(ham.yedek, false);
  return v;
}

/** sinir: oynanabilen rakip sayısı. Ücretsiz oyunda js/tam.js daha küçük verir. Sınırın ötesindeki yıldızlar kayıtta durur. */
export const acikMi = (veri, i, sinir = RAKIPLER.length) => i < sinir && (i === 0 || veri.yildiz[i - 1] > 0);
/** Sınır içinde henüz geçilmemiş ilk rakip. Hepsi geçildiyse -1. */
export const siradaki = (veri, sinir = RAKIPLER.length) => veri.yildiz.slice(0, sinir).indexOf(0);

export function kayitAc(depo) {
  const k = { veri: bosVeri(), kalici: true };
  try { k.veri = temizle(JSON.parse(depo.getItem(ANAHTAR) ?? 'null')); } catch (h) { if (!(h instanceof SyntaxError)) k.kalici = false; }
  const yaz = () => { try { depo.setItem(ANAHTAR, JSON.stringify(k.veri)); } catch { k.kalici = false; } };
  k.taslak = (i) => [...(k.veri.taslak[i] ?? bosZar())];
  k.taslakYaz = (i, zar) => { k.veri.taslak[i] = [...zar]; yaz(); };
  k.yildizVer = (i, n) => {
    if (n <= 0) return;
    k.veri.yildiz[i] = Math.max(k.veri.yildiz[i], n);
    k.veri.yedek = null; // Yeni ilerleme başladı, eskisi artık geri alınmaz.
    yaz();
  };
  k.bosMu = () => k.veri.yildiz.every((y) => !y) && !Object.values(k.veri.taslak).some((z) => topla(z));
  k.sifirla = () => {
    const { yildiz, taslak, yedek } = k.veri;
    // Yıldız kazanılmadan yeniden sıfırlanırsa eski yıldızların yedeği korunur.
    const koru = yedek && !yildiz.some(Boolean);
    k.veri = { ...bosVeri(), yedek: koru ? yedek : { yildiz, taslak } };
    yaz();
  };
  k.geriAlinirMi = () => !!k.veri.yedek;
  k.geriAl = () => { if (k.veri.yedek) { k.veri = { ...k.veri.yedek, yedek: null }; yaz(); } };
  yaz();
  return k;
}

const DIL_ANAHTARI = 'zar-ustasi-dil';
/** Dil seçimi ilerlemeden ayrı durur. İlerlemeyi sıfırlamak dili değiştirmez. */
export function dilKaydi(depo) {
  return {
    oku: () => { try { return depo.getItem(DIL_ANAHTARI); } catch { return null; } },
    yaz: (kod) => { try { depo.setItem(DIL_ANAHTARI, kod); return true; } catch { return false; } },
  };
}
