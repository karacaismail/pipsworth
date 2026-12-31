import { YUZ_SAYISI, TOPLAM_PUAN, EN_COK_YUZ, HEDEF_PUAN, topla, gecerliMi, karsilastir, tablo, ustunMu, yildiz, enIyiZar } from './oyun.js';
import { RAKIPLER } from './rakipler.js';
import { yeniDuello, atisYap, hepsiniAt, sonucMetni, yildizMetni } from './akis.js';
import { kayitAc, acikMi, siradaki } from './kayit.js';
import { karakter, oyuncu, yuz, yuzler, zarEtiketi, yildizlar, kilit, isaret } from './cizim.js';
import { m, mk, ml, sayi, duz, cumle, kacis } from './ceviri.js';
import { dilBaslat } from './sayfa.js';
import { gonder, titret } from './yerel.js';
import './klavye.js';

const $ = (id) => document.getElementById(id);
const yaz = (id, metin) => { $(id).textContent = metin; };
const ciz = (id, html) => { $(id).innerHTML = html; };
const ad = (i) => ml('rakip.ad')[i];
const zarCiz = (id, zar) => { ciz(id, yuzler(zar)); $(id).setAttribute('aria-label', zarEtiketi(zar)); };

let depo = null;
try { depo = window.localStorage; } catch { /* Depo kapalı. Oyun bellekte sürer. */ }
const kayit = kayitAc(depo);

/* ---------- Ustalık yolu ---------- */
function yolCiz() {
  const { yildiz: y } = kayit.veri;
  const sira = siradaki(kayit.veri);
  const hedef = sira < 0 ? RAKIPLER.length - 1 : sira;
  const r = RAKIPLER[hedef], hedefAd = ad(hedef);
  ciz('acilis-karakter', karakter(hedef));
  zarCiz('acilis-zar', r.zar);
  yaz('acilis-rakip-adi', sira < 0 ? m('acilis.hepsi') : m(sira ? 'acilis.siradaki' : 'acilis.ilk', { ad: hedefAd }));
  yaz('basla', sira < 0 ? m('acilis.yeniden', { ad: hedefAd }) : m('acilis.basla'));
  $('basla').href = `#rakip-${hedef + 1}`;
  yaz('yildiz-toplam', m('yol.yildiz', { n: y.reduce((a, b) => a + b, 0), hepsi: RAKIPLER.length * 3 }));
  ciz('duraklar', RAKIPLER.map((_, i) => {
    const acik = acikMi(kayit.veri, i);
    const ek = y[i] ? yildizlar(y[i]) : acik ? `<span class="sirada">${mk('yol.sirada')}</span>` : `${kilit()}<span class="gizli-yazi">${mk('yol.kilitli', { no: i })}</span>`;
    const ic = `${karakter(i)}<span class="durak-ust"><span class="durak-no">${sayi(i + 1)}</span>${ek}</span><span class="durak-ad">${kacis(ad(i))}</span>`;
    return `<li class="${y[i] ? 'gecildi' : acik ? 'siradaki' : 'kilitli'}">${acik
      ? `<a class="durak" href="#rakip-${i + 1}">${ic}</a>`
      : `<button type="button" class="durak" aria-disabled="true" data-kilit="${i}">${ic}</button>`}</li>`;
  }).join(''));
  $('kilit-notu').hidden = true;
  bildirimCiz();
  yolCizgisi();
}

function bildirimCiz() {
  const geri = kayit.geriAlinirMi();
  $('yol-bildirim').hidden = !geri && kayit.kalici;
  $('sifir-geri').hidden = !geri;
  $('yol-bildirim').firstElementChild.textContent = cumle(geri && m('yol.sifirlandi'), !kayit.kalici && m('yol.saklanamiyor'));
  const bos = kayit.bosMu();
  $('sifirla-ilerleme').hidden = bos;
}

/** Yolu durakların gerçek yerlerinden geçirir. Satır sonunda dışarıdan döner. */
function yolCizgisi() {
  const alan = $('duraklar');
  const w = alan.clientWidth, h = alan.clientHeight;
  if (!w || alan.children.length < 2) return;
  const kutu = alan.getBoundingClientRect();
  const n = [...alan.children].map((li) => {
    const b = li.querySelector('.karakter').getBoundingClientRect();
    return [b.left - kutu.left + b.width / 2, b.top - kutu.top + b.height * 0.62];
  });
  const tekSutun = Math.abs(n[1][0] - n[0][0]) < 4;
  const cizgi = (son) => {
    if (tekSutun) return `M${n[0]}L${n[son]}`;
    let d = `M${n[0]}`;
    for (let i = 1; i <= son; i++) {
      const [x0, y0] = n[i - 1], [x, y] = n[i];
      if (Math.abs(y - y0) < 40) { n[i][1] = y0; d += `L${x} ${y0}`; continue; }
      const sag = x0 > w / 2, k = sag ? w : 0, q = sag ? -1 : 1, u = 24;
      d += `L${k + q * u} ${y0}Q${k} ${y0} ${k} ${y0 + u}V${y - u}Q${k} ${y} ${k + q * u} ${y}L${x} ${y}`;
    }
    return d;
  };
  const sira = siradaki(kayit.veri);
  $('yol-cizgi').setAttribute('viewBox', `0 0 ${w} ${h}`);
  $('yol-cizgi').querySelector('.yol-tum').setAttribute('d', cizgi(n.length - 1));
  $('yol-cizgi').querySelector('.yol-gecilen').setAttribute('d', cizgi(sira < 0 ? n.length - 1 : sira));
}
new ResizeObserver(yolCizgisi).observe($('duraklar'));

$('duraklar').addEventListener('click', (o) => {
  const d = o.target.closest('[data-kilit]');
  if (!d) return;
  const i = Number(d.dataset.kilit);
  const metin = m('yol.kilitNotu', { ad: ad(i), no: i, onceki: ad(i - 1) });
  yaz('kilit-notu', metin); $('kilit-notu').hidden = false; yaz('duyuru', metin);
});
$('sifirla-ilerleme').addEventListener('click', () => { $('sifir-onay').returnValue = ''; $('sifir-onay').showModal(); });
$('sifir-onay').addEventListener('close', () => {
  if ($('sifir-onay').returnValue !== 'sil') return;
  kayit.sifirla(); gecmis.clear(); duello = null;
  yolCiz(); $('sifir-geri').focus(); yaz('duyuru', cumle(m('yol.sifirlandi'), m('yol.geriAlinir')));
});
$('sifir-geri').addEventListener('click', () => { kayit.geriAl(); yolCiz(); $('oyun-adi').focus(); yaz('duyuru', m('yol.geriGeldi')); });

/* ---------- Zar kurma ---------- */
let no = 0;            // Açık rakibin sırası
let zar = [];          // Oyuncunun kurduğu zar
const gecmis = new Map(); // Rakip başına geri alma adımları
const adimlar = () => gecmis.get(no) ?? gecmis.set(no, []).get(no);

ciz('tezgah', Array.from({ length: YUZ_SAYISI }, (_, i) => `<div class="tezgah-yuz" role="group">
  <button type="button" class="ayar" data-yuz="${i}" data-fark="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
  <span class="yuz-kutu"></span>
  <button type="button" class="ayar" data-yuz="${i}" data-fark="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div>`).join(''));
ciz('kese-tas', '<i></i>'.repeat(TOPLAM_PUAN));
const kutular = [...$('tezgah').querySelectorAll('.yuz-kutu')];
const taslar = [...$('kese-tas').children];
/** Tezgâhın erişilebilir adlarını etkin dile göre yazar. */
function tezgahAdlandir() {
  [...$('tezgah').children].forEach((grup, i) => {
    const [artir, azalt] = grup.querySelectorAll('.ayar');
    grup.setAttribute('aria-label', m('kurma.yuz', { no: i + 1 }));
    artir.setAttribute('aria-label', m('kurma.artir', { no: i + 1 }));
    azalt.setAttribute('aria-label', m('kurma.azalt', { no: i + 1 }));
  });
  for (const k of kutular) k.dataset.sayi = '';
}

function kurmaAc() {
  const r = RAKIPLER[no];
  zar = kayit.taslak(no);
  ciz('kurma-karakter', karakter(no));
  yaz('kurma-ad', ad(no));
  zarCiz('kurma-rakip-zar', r.zar);
  ipucuAyarla(false);
  kurmaCiz();
}

const kapali = (dugme, evet) => dugme.setAttribute('aria-disabled', String(evet));

function kurmaCiz() {
  const kalan = TOPLAM_PUAN - topla(zar);
  yaz('kalan', sayi(kalan));
  yaz('kalan-yazi', m('kurma.kalan', { n: kalan }));
  taslar.forEach((t, i) => t.classList.toggle('dolu', i < kalan));
  kutular.forEach((k, i) => {
    if (k.dataset.sayi === String(zar[i])) return;
    k.dataset.sayi = zar[i];
    k.innerHTML = `${yuz(zar[i], sayi(zar[i]))}<b aria-hidden="true">${sayi(zar[i])}</b>`;
  });
  for (const d of $('tezgah').querySelectorAll('.ayar')) {
    const v = zar[d.dataset.yuz];
    kapali(d, d.dataset.fark === '1' ? kalan === 0 || v === EN_COK_YUZ : v === 0);
  }
  kapali($('geri-al'), !adimlar().length);
  kapali($('zar-sifirla'), topla(zar) === 0);
  kapali($('duelloya'), !gecerliMi(zar));
  yaz('kurma-neden', kalan ? m('kurma.once', { n: kalan }) : m('kurma.hazir'));
  $('ozet').hidden = $('ipucu').hidden;
  if (!$('ipucu').hidden) ipucuCiz(kalan);
}

const uyar = (metin) => { yaz('kurma-neden', metin); yaz('duyuru', metin); };

function degistir(yeni, adimEkle = true) {
  if (adimEkle) adimlar().push([...zar]);
  zar = yeni;
  kayit.taslakYaz(no, zar);
  kurmaCiz();
}

/** Bir yüzü bir puan değiştirir. Olmuyorsa nedenini söyler ve false döner. */
function ayarla(dugme, adimEkle) {
  const i = Number(dugme.dataset.yuz), fark = Number(dugme.dataset.fark);
  if (fark > 0 && zar[i] === EN_COK_YUZ) { uyar(m('kurma.enCok')); return false; }
  if (fark > 0 && topla(zar) === TOPLAM_PUAN) { uyar(m('kurma.puanYok')); return false; }
  if (fark < 0 && zar[i] === 0) { uyar(m('kurma.yuzBos')); return false; }
  degistir(zar.map((v, j) => (j === i ? v + fark : v)), adimEkle);
  yaz('duyuru', cumle(m('kurma.yuzDuyuru', { no: i + 1, deger: zar[i], kalan: TOPLAM_PUAN - topla(zar) }), !$('ipucu').hidden && sayimYazisi()));
  return true;
}

/* Basılı tutunca puan art arda işler. Bütün basış tek adımda geri alınır. */
let bekle = 0, tekrar = 0, tekrarladi = false;
const birak = () => { clearTimeout(bekle); clearInterval(tekrar); };
$('tezgah').addEventListener('pointerdown', (o) => {
  const d = o.target.closest('.ayar');
  tekrarladi = false; birak();
  if (!d || o.button) return;
  bekle = setTimeout(() => {
    tekrarladi = true;
    if (!ayarla(d, true)) return;
    tekrar = setInterval(() => { if (!ayarla(d, false)) birak(); }, 140);
  }, 420);
});
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, birak);
$('tezgah').addEventListener('pointerleave', birak);
$('tezgah').addEventListener('contextmenu', (o) => o.preventDefault());
$('tezgah').addEventListener('click', (o) => {
  const d = o.target.closest('.ayar');
  if (d && !(tekrarladi && o.detail)) ayarla(d, true);
  tekrarladi = false;
});

$('geri-al').addEventListener('click', () => {
  const onceki = adimlar().pop();
  if (!onceki) return uyar(m('kurma.adimYok'));
  degistir(onceki, false); yaz('duyuru', m('kurma.geriAlindi', { kalan: TOPLAM_PUAN - topla(zar) }));
});
$('zar-sifirla').addEventListener('click', () => {
  if (!topla(zar)) return uyar(m('kurma.zarBos'));
  degistir(Array(YUZ_SAYISI).fill(0)); yaz('duyuru', cumle(m('kurma.zarSifirlandi'), m('yol.geriAlinir')));
});

/* ---------- İpucu ---------- */
const sayimYazisi = () => { const s = karsilastir(zar, RAKIPLER[no].zar); return m('ipucu.sayim', s); };
const TUR = { 1: ['kazan', 'ortak.kazanma'], 0: ['berabere', 'ortak.beraberlik'], '-1': ['kaybet', 'ortak.kaybetme'] };
function ipucuAyarla(acik) {
  $('ipucu').hidden = $('ozet').hidden = !acik; $('ipucu-soz').hidden = acik;
  $('ipucu-dugme').setAttribute('aria-expanded', String(acik));
  yaz('ipucu-dugme', m(acik ? 'kurma.ipucuKapat' : 'kurma.ipucuAc'));
  if (acik) ipucuCiz(TOPLAM_PUAN - topla(zar));
}
$('ipucu-dugme').addEventListener('click', () => {
  ipucuAyarla($('ipucu').hidden);
  if (!$('ipucu').hidden) $('ipucu').scrollIntoView({ block: 'nearest' });
});
function ipucuCiz(kalan) {
  const r = RAKIPLER[no].zar, s = karsilastir(zar, r);
  for (const yer of ['sayim', 'ozet']) ciz(yer, [1, 0, -1].map((t) => `<li class="s-${TUR[t][0]}"><span class="ornek">${isaret(t)}</span><strong>${sayi(s[TUR[t][0]])}</strong> <span>${mk(TUR[t][1])}</span></li>`).join(''));
  ciz('ipucu-tablo', `<caption class="gizli-yazi">${mk('ipucu.tablo')}</caption>
    <thead><tr><td class="kose">${mk('ortak.siz')}</td><th scope="colgroup" colspan="6">${mk('ortak.rakip')}</th></tr><tr><td></td>${r.map((v) => `<th scope="col">${sayi(v)}</th>`).join('')}</tr></thead>
    <tbody>${tablo(zar, r).map((satir, i) => `<tr><th scope="row">${sayi(zar[i])}</th>${satir.map((t) => `<td class="s-${TUR[t][0]}">${isaret(t)}<span class="gizli-yazi">${mk(TUR[t][1])}</span></td>`).join('')}</tr>`).join('')}</tbody>`);
  yaz('ipucu-karar', kalan ? m('ipucu.dagitinca', { n: kalan })
    : m(ustunMu(zar, r) ? 'ipucu.ustun' : s.kazan === s.kaybet ? 'ipucu.esit' : 'ipucu.geride'));
}

/* ---------- Düello ---------- */
let duello = null; // { ...akis.js durumu, no }
$('duelloya').addEventListener('click', () => {
  if (!gecerliMi(zar)) return uyar(m('kurma.once', { n: TOPLAM_PUAN - topla(zar) }));
  duello = { ...yeniDuello(zar, RAKIPLER[no].zar), no };
  location.hash = `duello-${no + 1}`;
});
ciz('duello-oyuncu', oyuncu());

const puanCiz = (n) => `${`<i class="dolu"></i>`.repeat(n)}${'<i></i>'.repeat(HEDEF_PUAN - n)}<span class="puan-sayi"><span class="gizli-yazi">${mk('duello.turEtiket')} </span>${sayi(n)}</span>`;
function duelloCiz() {
  const d = duello, s = d.son;
  yaz('duello-baslik', m('duello.baslik', { ad: ad(d.no) }));
  yaz('duello-ad', ad(d.no));
  for (const [yan, liste, sira, puan] of [['rakip', d.rakipZar, s?.rakipSira, d.rakip], ['siz', d.benimZar, s?.benimSira, d.siz]]) {
    ciz(`puan-${yan}`, puanCiz(puan));
    ciz(`atilan-${yan}`, s ? yuz(liste[sira]) : '<svg class="yuz bekleyen" viewBox="0 0 60 60" aria-hidden="true"><rect x="2" y="2" width="56" height="56" rx="13"/></svg>');
    $(`atilan-${yan}`).dataset.atis = s ? d.atis % 2 : '';
    zarCiz(`serit-${yan}`, liste);
    if (s) { $(`serit-${yan}`).classList.add('secili'); $(`serit-${yan}`).children[sira].classList.add('gelen'); } else $(`serit-${yan}`).classList.remove('secili');
  }
  const atilan = s && { siz: d.benimZar[s.benimSira], rakip: d.rakipZar[s.rakipSira] };
  yaz('atis-sonuc', !s ? m('duello.kural')
    : d.bitti ? cumle(m('duello.sonAtis', atilan), m(d.siz > d.rakip ? 'duello.bittiSiz' : 'duello.bittiRakip', { n: d.atis }))
      : cumle(m('duello.atis', atilan), m(s.sonuc > 0 ? 'duello.turSiz' : s.sonuc < 0 ? 'duello.turRakip' : 'duello.turBerabere')));
  $('at').hidden = $('hepsini-at').hidden = d.bitti;
  $('sonuca').hidden = !d.bitti;
  $('sonuca').href = `#sonuc-${d.no + 1}`;
}
function atildi() {
  if (duello.bitti) {
    // İlerleme plana bağlıdır. yildiz() plan üstün değilse 0 verir.
    duello.eski = kayit.veri.yildiz[duello.no];
    duello.yildiz = yildiz(duello.benimZar, duello.rakipZar);
    kayit.yildizVer(duello.no, duello.yildiz);
  }
  duelloCiz();
  titret('hafif');
  if (duello.bitti) { titret(duello.siz > duello.rakip ? 'basari' : 'hata'); $('sonuca').focus({ preventScroll: true }); }
}
$('at').addEventListener('click', () => { if (!duello.bitti) { atisYap(duello); atildi(); } });
$('hepsini-at').addEventListener('click', () => { if (!duello.bitti) { hepsiniAt(duello); atildi(); } });

/* ---------- Sonuç ---------- */
function sonucCiz() {
  const d = duello, sayim = karsilastir(d.benimZar, d.rakipZar), metin = sonucMetni(sayim, d.siz > d.rakip);
  const sonuncu = d.no === RAKIPLER.length - 1;
  $('ekran-sonuc').classList.toggle('gecti', metin.gecti);
  ciz('sonuc-karakter', karakter(d.no));
  yaz('sonuc-baslik', metin.baslik);
  yaz('sonuc-duello', m('sonuc.turlar', { siz: d.siz, rakip: d.rakip }));
  ciz('sonuc-yildiz', yildizlar(d.yildiz));
  yaz('sonuc-durum', m(metin.gecti
    ? sonuncu ? 'sonuc.sonRakip' : d.eski ? 'sonuc.yineGecti' : 'sonuc.gecti'
    : d.eski ? 'sonuc.onceGecti' : 'sonuc.gecilmedi'));
  yaz('sonuc-neden', metin.neden);
  yaz('sonuc-yildiz-neden', yildizMetni(sayim.kazan - sayim.kaybet, enIyiZar(d.rakipZar).fark, d.yildiz));
  ciz('cubuklar', [1, 0, -1].map((t) => {
    const [tur, yazi] = TUR[t], n = sayim[tur];
    return `<div class="cubuk s-${tur}"><p>${mk(yazi)} <strong>${sayi(n)}</strong></p><svg viewBox="0 0 360 16" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<rect class="${i < n ? 'dolu' : ''}" x="${i * 10 + 1}" y="0" width="8" height="16"/>`).join('')}</svg></div>`;
  }).join(''));
  yaz('sonuc-daha-iyi', metin.gecti && d.yildiz < 3 ? m('sonuc.dahaIyi') : '');
  yaz('ders-baslik', m('sonuc.dersBaslik', { ad: ad(d.no) }));
  yaz('sonuc-ders', ml('rakip.ders')[d.no]);
  const yeniden = `#rakip-${d.no + 1}`;
  const ileri = kayit.veri.yildiz[d.no] > 0 && !sonuncu ? [`#rakip-${d.no + 2}`, m('sonuc.ileri')] : null;
  const tekrarYazi = m(metin.gecti && d.yildiz === 3 ? 'sonuc.tekrar' : metin.gecti ? 'sonuc.dahaIyiZar' : 'sonuc.dene');
  const sirala = metin.gecti && ileri ? [ileri, [yeniden, tekrarYazi]] : [[yeniden, tekrarYazi], ileri];
  for (const [i, id] of ['sonuc-ana', 'sonuc-yan'].entries()) {
    $(id).hidden = !sirala[i];
    if (sirala[i]) { $(id).href = sirala[i][0]; yaz(id, sirala[i][1]); }
  }
}

/* ---------- Ekranlar arası geçiş ---------- */
const EKRANLAR = {
  yol: [yolCiz, 'oyun-adi'], kurma: [kurmaAc, 'kurma-ad'],
  duello: [() => { ciz('duello-karakter', karakter(no)); duelloCiz(); }, () => (duello.bitti ? 'sonuca' : 'at')], sonuc: [sonucCiz, 'sonuc-baslik'],
};
let acikEkran = null;
const baslikYaz = () => { document.title = duz(acikEkran === 'yol' ? m('oyun.ad') : `${ad(no)} · ${m('oyun.ad')}`); };
function goster(ekran) {
  const degisti = acikEkran !== null;
  for (const e of Object.keys(EKRANLAR)) $(`ekran-${e}`).hidden = e !== ekran;
  acikEkran = ekran;
  yaz('duyuru', '');
  const [ac, odak] = EKRANLAR[ekran];
  ac();
  baslikYaz();
  if (degisti) { scrollTo(0, 0); $(typeof odak === 'function' ? odak() : odak).focus({ preventScroll: true }); }
}
function yonlendir() {
  const [, ekran, sirasi] = location.hash.match(/^#(rakip|duello|sonuc)-(\d+)$/) ?? [];
  const i = Number(sirasi) - 1;
  if (!ekran) {
    if (acikEkran === 'yol' && location.hash) return; // Sayfa içi bağlantı
    goster('yol');
    if (location.hash === '#ebeveyn') $('ebeveyn').scrollIntoView();
    return;
  }
  const degistir = (h) => { history.replaceState(null, '', h); yonlendir(); };
  if (!RAKIPLER[i] || !acikMi(kayit.veri, i)) return degistir('#yol');
  // Düello bellekte durur. Sayfa yenilenirse kurulan zara dönülür.
  if (ekran !== 'rakip' && duello?.no !== i) return degistir(`#rakip-${i + 1}`);
  if (ekran === 'sonuc' && !duello.bitti) return degistir(`#duello-${i + 1}`);
  no = i;
  goster(ekran === 'rakip' ? 'kurma' : ekran);
}
// Basılı kalan Enter, yeni gelen düğmeye kendiliğinden basmasın.
addEventListener('keydown', (o) => { if (o.repeat && o.key === 'Enter' && !o.target.closest?.('.ayar')) o.preventDefault(); });

// Dil hazır olunca oyun açılır. Dil yalnız yol ekranında değişir, öbür ekranlar açılırken yeni dille çizilir.
dilBaslat(() => { tezgahAdlandir(); baslikYaz(); if (acikEkran === 'yol') yolCiz(); yaz('duyuru', $('ekran-yol').querySelector('.dil-dugme').getAttribute('aria-label')); })
  .then(() => { tezgahAdlandir(); addEventListener('hashchange', yonlendir); yonlendir(); gonder('hazir'); });
