// Sayfanın dilini kurar: dili seçer, sözlüğü yükler, <html lang dir> ile sabit metinleri yazar, dil seçiciyi bağlar.
// HTML içinde: data-m="anahtar" metni, data-m-aria="anahtar" aria-label değerini, data-sayfa="ad" bağlantıyı alır.
import { YEDEK_DIL, dilBul, dilSec, yon } from './diller.js';
import { kur, m, aktifDil } from './ceviri.js';
import { dilKaydi } from './kayit.js';
import { seciciKur } from './secici.js';
import { gonder, kabukOku, sitedeMi, disBaglantilariBagla } from './yerel.js';
import yedekSozluk from './dil-en.js';

let depo = null;
try { depo = window.localStorage; } catch { /* Depo kapalı. Dil seçimi yalnız bu açılışta geçerli olur. */ }
const kayit = dilKaydi(depo);
const kok = document.documentElement;
// Adresteki ?dil=xx o açılışta dili zorlar ve kayıtlı seçimden önce gelir. Mağaza görüntüleri ve uygulama kabuğu bunu kullanır.
// ?kabuk=android|ios oyunun uygulama kabuğunda çalıştığını söyler. Kabukta ?dil= sistemin seçtiği dildir.
let zorla = dilBul(new URLSearchParams(location.search).get('dil'));
export const kabuk = kabukOku(location.search);
if (kabuk) kok.dataset.kabuk = kabuk;
if (!sitedeMi(kabuk, location.protocol)) kok.dataset.paket = '';
disBaglantilariBagla();
/** Sayfalar arası bağlantıda taşınan parametreler: kabuk ve zorlanan dil. */
const sorgu = () => { const p = new URLSearchParams(); if (kabuk) p.set('kabuk', kabuk); if (zorla) p.set('dil', zorla); const m2 = p.toString(); return m2 ? `?${m2}` : ''; };
const trEn = (tr, en) => () => (aktifDil() === 'tr' ? tr : en); // Türkçe dışındaki dillerde İngilizce sayfa açılır.
const SAYFALAR = { oyun: () => 'index.html', baski: () => 'yazdir.html', gizlilik: trEn('gizlilik.html', 'privacy.html'),
  fiyat: trEn('fiyat.html', 'pricing.html'), kosullar: trEn('kosullar.html', 'terms.html'), iade: trEn('iade.html', 'refunds.html') };
const seciciler = [];

const yukle = async (kod) => (kod === YEDEK_DIL ? yedekSozluk : (await import(`./dil-${kod}.js`)).default);

/** Sabit metinleri ve sayfa bağlantılarını etkin dile göre yazar. */
function sabitYaz() {
  for (const o of document.querySelectorAll('[data-m]')) o.textContent = m(o.dataset.m);
  for (const o of document.querySelectorAll('[data-m-aria]')) o.setAttribute('aria-label', m(o.dataset.mAria));
  for (const a of document.querySelectorAll('a[data-sayfa]')) {
    a.setAttribute('href', SAYFALAR[a.dataset.sayfa]() + sorgu());
  }
  for (const s of seciciler) s.guncelle();
}

async function uygula(kod) {
  kur(kod, await yukle(kod));
  kok.lang = kod; kok.dir = yon(kod); kok.dataset.dil = kod;
  sabitYaz();
}

/**
 * Dili kurar ve dil seçicileri bağlar. degisince(), kullanıcı dil değiştirince çağrılır.
 * Seçilen dil yüklenemezse İngilizce açılır.
 */
export async function dilBaslat(degisince = () => {}) {
  for (const kap of document.querySelectorAll('[data-dil-secici]')) {
    seciciler.push(seciciKur(kap, async (kod) => {
      await uygula(kod);
      kayit.yaz(kod);
      if (zorla) { zorla = null; history.replaceState(null, '', location.pathname + sorgu() + location.hash); sabitYaz(); }
      gonder('dil', { kod });
      degisince();
    }));
  }
  const ilk = dilSec({ zorla, kayitli: kayit.oku(), tercihler: navigator.languages ?? [navigator.language] });
  try { await uygula(ilk); } catch { await uygula(YEDEK_DIL); }
}
