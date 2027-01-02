import { YUZ_SAYISI, TOPLAM_PUAN, EN_COK_YUZ, HEDEF_PUAN, topla, gecerliMi, karsilastir, tablo, ustunMu, yildiz, enIyiZar, puanTasimalari } from './oyun.js';
import { RAKIPLER } from './rakipler.js';
import { yeniDuello, atisYap, hepsiniAt, sonucMetni, yildizMetni } from './akis.js';
import { kayitAc, acikMi, siradaki } from './kayit.js';
import { karakter, oyuncu, yuz, yuzler, zarEtiketi, yildizlar, kilit, kutu, isaret } from './cizim.js';
import { m, mk, ml, sayi, duz, cumle, kacis } from './ceviri.js';
import { dilBaslat, kabuk } from './sayfa.js';
import { UCRETSIZ_RAKIP, sinirBul, tamKaydi, magazaKur } from './tam.js';
import { WEB_TAM } from './site.js';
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
const magaza = magazaKur({ kayit: tamKaydi(depo), gonder: (is) => gonder('magaza', { is }), degisti: magazaDegisti });
/** Oynanabilen rakip sayısı. Satın alma durumu değişince değişir. */
const sinir = () => sinirBul({ kabuk, tam: magaza.durum.tam, webTam: WEB_TAM });
const sinirli = () => sinir() < RAKIPLER.length;

/* ---------- Ustalık yolu ---------- */
function yolCiz() {
  const { yildiz: y } = kayit.veri, son = sinir();
  const sira = siradaki(kayit.veri, son);
  const hedef = sira < 0 ? son - 1 : sira;
  const r = RAKIPLER[hedef], hedefAd = ad(hedef);
  ciz('acilis-karakter', karakter(hedef));
  zarCiz('acilis-zar', r.zar);
  yaz('acilis-rakip-adi', sira < 0 ? m(sinirli() ? 'acilis.ilkler' : 'acilis.hepsi', { n: son }) : m(sira ? 'acilis.siradaki' : 'acilis.ilk', { ad: hedefAd }));
  yaz('basla', sira < 0 ? m('acilis.yeniden', { ad: hedefAd }) : m('acilis.basla'));
  $('basla').href = `#rakip-${hedef + 1}`;
  // Sınırlı oyunda sayı yalnız ilk rakipleri kapsar ve bunu söyler. Ötedeki eski yıldızlar duraklarında görünür.
  const toplam = y.slice(0, son).reduce((a, b) => a + b, 0);
  yaz('yildiz-toplam', sinirli() ? m('yol.ilkYildiz', { n: son, y: toplam, hepsi: son * 3 }) : m('yol.yildiz', { n: toplam, hepsi: son * 3 }));
  $('tam-aciklama').hidden = !sinirli();
  ciz('tam-aciklama', `${kutu()} ${mk('yol.tamAciklama', { ilk: son + 1, son: RAKIPLER.length })}`);
  ciz('duraklar', RAKIPLER.map((_, i) => {
    // Ücretsiz sınırın ötesi: kazanılmış yıldız varsa görünür, kutu simgesi tam oyunu gösterir.
    const tamda = i >= son, acik = acikMi(kayit.veri, i, son);
    const ek = tamda ? `${y[i] ? yildizlar(y[i]) : ''}${kutu()}<span class="gizli-yazi">${mk('yol.tamda')}</span>` : y[i] ? yildizlar(y[i]) : acik ? `<span class="sirada">${mk('yol.sirada')}</span>` : `${kilit()}<span class="gizli-yazi">${mk('yol.kilitli', { no: i })}</span>`;
    const ic = `${karakter(i)}<span class="durak-ust"><span class="durak-no">${sayi(i + 1)}</span>${ek}</span><span class="durak-ad">${kacis(ad(i))}</span>`;
    if (tamda) return `<li class="tamda"><button type="button" class="durak" data-tam="${i}">${ic}</button></li>`;
    return `<li class="${y[i] ? 'gecildi' : acik ? 'siradaki' : 'kilitli'}">${acik
      ? `<a class="durak" href="#rakip-${i + 1}">${ic}</a>`
      : `<button type="button" class="durak" aria-disabled="true" data-kilit="${i}">${ic}</button>`}</li>`;
  }).join(''));
  $('kilit-notu').hidden = true;
  cizilenSinir = son;
  bildirimCiz();
  tamCiz();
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
  const cizgi = (son, bas = 0) => {
    if (tekSutun) return `M${n[bas]}L${n[son]}`;
    let d = `M${n[bas]}`;
    for (let i = bas + 1; i <= son; i++) {
      const [x0, y0] = n[i - 1], [x, y] = n[i];
      if (Math.abs(y - y0) < 40) { n[i][1] = y0; d += `L${x} ${y0}`; continue; }
      const sag = x0 > w / 2, k = sag ? w : 0, q = sag ? -1 : 1, u = 24;
      d += `L${k + q * u} ${y0}Q${k} ${y0} ${k} ${y0 + u}V${y - u}Q${k} ${y} ${k + q * u} ${y}L${x} ${y}`;
    }
    return d;
  };
  const ucret = sinir() - 1, sira = siradaki(kayit.veri, sinir());
  cizgi(n.length - 1); // Aynı satırdaki durakların yüksekliğini eşitler.
  $('yol-cizgi').setAttribute('viewBox', `0 0 ${w} ${h}`);
  $('yol-cizgi').querySelector('.yol-tum').setAttribute('d', cizgi(ucret));
  $('yol-cizgi').querySelector('.yol-tam').setAttribute('d', sinirli() ? cizgi(n.length - 1, ucret) : '');
  $('yol-cizgi').querySelector('.yol-gecilen').setAttribute('d', cizgi(sira < 0 ? ucret : sira));
}
new ResizeObserver(yolCizgisi).observe($('duraklar'));

$('duraklar').addEventListener('click', (o) => {
  const d = o.target.closest('[data-kilit], [data-tam]');
  if (!d) return;
  const tamda = d.dataset.tam !== undefined, i = Number(tamda ? d.dataset.tam : d.dataset.kilit);
  const metin = tamda ? m('yol.tamNotu', { ad: ad(i), n: sinir() }) : m('yol.kilitNotu', { ad: ad(i), no: i, onceki: ad(i - 1) });
  yaz('kilit-soz', metin); $('kilit-yol').hidden = !tamda; $('kilit-notu').hidden = false;
  // Odak nota geçer: ekran okuyucu notu okur, kapatma düğmesi bir, ebeveyn bağlantısı iki Tab uzaktadır.
  notDuragi = i; $('kilit-notu').focus({ preventScroll: true });
});
let notDuragi = 0; // Notu açan durak. Not kapanınca odak oraya döner.
function notKapat() { $('kilit-notu').hidden = true; $('duraklar').children[notDuragi].querySelector('.durak').focus({ preventScroll: true }); }
$('kilit-kapat').addEventListener('click', notKapat);
$('kilit-notu').addEventListener('keydown', (o) => { if (o.key === 'Escape') notKapat(); });
$('sifirla-ilerleme').addEventListener('click', () => { $('sifir-onay').returnValue = ''; $('sifir-onay').showModal(); });
$('sifir-onay').addEventListener('close', () => {
  if ($('sifir-onay').returnValue !== 'sil') return;
  kayit.sifirla(); gecmis.clear(); duello = null;
  yolCiz(); $('sifir-geri').focus(); yaz('duyuru', cumle(m('yol.sifirlandi'), m('yol.geriAlinir')));
});
$('sifir-geri').addEventListener('click', () => { kayit.geriAl(); yolCiz(); $('oyun-adi').focus(); yaz('duyuru', m('yol.geriGeldi')); });

/* ---------- Tam oyun (ebeveyn bölümü) ---------- */
const DURUM_METNI = { yukleniyor: 'tam.yukleniyor', yok: 'tam.yok', bekliyor: 'tam.bekliyor', denetleniyor: 'tam.denetleniyor', belirsiz: 'tam.belirsiz', tam: 'tam.acik' };
const MESAJ_METNI = { hata: 'tam.hata', bulunamadi: 'tam.bulunamadi', yok: 'tam.yok', iptal: 'tam.iptal', kapiIptal: 'tam.kapiIptal', geriIptal: 'tam.geriIptal' };
const ANA_METNI = { yok: 'tam.yeniden', bekliyor: 'tam.denetle', denetleniyor: 'tam.denetle', belirsiz: 'tam.denetle' };
/** Kapı kapalıyken yalnız yetişkinin başlattığı işin sonucu ve bekleyen onay yazılır. */
function tamDurumMetni({ asama, mesaj, is, kapi }) {
  const sonuc = MESAJ_METNI[mesaj], acik = kapi === 'acik' || asama === 'bekliyor' || asama === 'belirsiz' || asama === 'tam';
  const a = asama === 'suruyor' ? (is === 'al' ? 'tam.suruyor' : 'tam.araniyor') : DURUM_METNI[asama];
  return cumle(acik && (!sonuc || asama === 'bekliyor' || asama === 'belirsiz') && a && m(a, { hepsi: RAKIPLER.length }), sonuc && m(sonuc));
}
/** Webde mağaza yoktur. Tam web sürümünde bölüm hiç görünmez, sınırlı web sürümünde yalnız bilgi verir. */
function tamCiz() {
  const d = magaza.durum, acik = d.kapi === 'acik', odak = document.activeElement;
  const odakta = $('tam-magaza').contains(odak) || $('tam-kapi') === odak;
  $('tam-alani').hidden = !kabuk && !sinirli();
  yaz('tam-soz', kabuk ? m('tam.soz', { n: RAKIPLER.length - UCRETSIZ_RAKIP }) : m('tam.mobilde', { n: UCRETSIZ_RAKIP }));
  $('tam-soz').hidden = Boolean(kabuk) && d.tam;
  // Apple kural 1.3: fiyat ve satın alma yalnız ebeveyn kapısı geçilince görünür.
  $('tam-kapi').hidden = !kabuk || d.tam || acik;
  $('tam-magaza').hidden = !kabuk || d.tam || !acik;
  yaz('tam-durum', kabuk ? tamDurumMetni(d) : '');
  $('tam-durum').hidden = !$('tam-durum').textContent;
  if (!kabuk) return;
  kapali($('tam-kapi'), d.kapi === 'soruluyor');
  // Fiyat satırı yerini hep korur. Böylece durum değişince düğmeler oynamaz. Bilinmeyen durumda fiyat gösterilmez.
  yaz('tam-fiyat', d.fiyat ?? '');
  $('tam-fiyat-satiri').classList.toggle('bos', !d.fiyat || d.asama === 'yok' || d.asama === 'yukleniyor');
  const mesgul = d.asama === 'suruyor' || d.asama === 'denetleniyor';
  yaz('tam-ana', m(ANA_METNI[d.asama] ?? 'tam.ac'));
  kapali($('tam-ana'), mesgul || d.asama === 'yukleniyor');
  kapali($('tam-geri'), mesgul || d.asama === 'belirsiz');
  $('tam-bastan').hidden = d.asama !== 'bekliyor' && !(d.asama === 'denetleniyor' && !d.is);
  kapali($('tam-bastan'), mesgul);
  // Odaktaki düğme gizlenince odak kaybolmaz: alan içinde ana düğmeye, alan kapanınca ya da bitince bölüm başlığına geçer.
  if (odakta && !odak.checkVisibility()) $(acik && $('tam-magaza').contains(odak) ? 'tam-ana' : 'tam-oyun').focus({ preventScroll: true });
}
let cizilenSinir = 0; // Ekrandaki yolun çizildiği sınır
let hazir = false;    // Dil yüklendi, ekran çizilebilir
function magazaDegisti(d, duyur) {
  if (!hazir) return;
  if (cizilenSinir !== sinir()) {
    cizilenSinir = sinir();
    if (acikEkran === 'yol') {
      const odak = [...$('duraklar').children].findIndex((li) => li.contains(document.activeElement)), nottaydi = $('kilit-notu').contains(document.activeElement);
      yolCiz();
      if (nottaydi) notKapat();
      if (odak >= 0) $('duraklar').children[odak].querySelector('.durak').focus({ preventScroll: true });
    } else if (acikEkran === 'sonuc') sonucCiz();
  }
  if (acikEkran !== 'yol') return;
  tamCiz();
  if (duyur) yaz('duyuru', cumle(tamDurumMetni(d), d.asama === 'hazir' && d.kapi === 'acik' && !d.mesaj && `${m('tam.fiyat')} ${d.fiyat}`));
}
$('tam-ana').addEventListener('click', () => { if (magaza.durum.asama === 'hazir') magaza.al(); else if (ANA_METNI[magaza.durum.asama]) magaza.sor(true); });
$('tam-kapi').addEventListener('click', () => magaza.kapiIste());
$('tam-bastan').addEventListener('click', () => magaza.onayBirak());
// Uygulama arka plana geçince satın alma alanı kapanır. Dönen kişi çocuk olabilir.
document.addEventListener('visibilitychange', () => magaza.sayfa(document.hidden));
window.addEventListener('focus', () => magaza.sayfa(document.hidden)); // Mağaza penceresi sayfayı gizlemeden de açılabilir.
$('tam-geri').addEventListener('click', () => magaza.geriYukle());
if (kabuk) window.zarMagaza = (n) => {
  const soruluyordu = magaza.durum.kapi === 'soruluyor';
  magaza.gelen(n);
  // Kapı düğmesi gitti. Dokunmatik ekranda düğme odak almamış olabilir, bu yüzden odak açıkça taşınır.
  if (soruluyordu && magaza.durum.kapi === 'acik' && acikEkran === 'yol') $('tam-oyun').focus({ preventScroll: true });
};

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
  tasimaNo = 0;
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
  tasimaNo = 0;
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
// Bütün yerelleştirilmiş sayfalarda aynı karşılaştırma alanını kullan.
let tasimaNo = 0;
$('ipucu-karar').insertAdjacentHTML('afterend', `<section class="tasima" id="tasima" aria-labelledby="tasima-baslik" hidden>
  <h3 id="tasima-baslik"></h3>
  <div id="tasima-etki">
    <p class="tasima-satir" id="tasima-yuzler"></p>
    <p class="tasima-satir" id="tasima-sayim"></p>
  </div>
  <div class="tasima-satir">
    <button type="button" class="dugme" id="tasima-baska"></button>
    <button type="button" class="dugme dugme-ana" id="tasima-uygula" aria-describedby="tasima-etki"></button>
  </div>
</section>`);

function tasimaCiz(rakip, once) {
  const secenekler = puanTasimalari(zar);
  $('tasima').hidden = !secenekler.length;
  if (!secenekler.length) return;
  const { veren, alan, yeni } = secenekler[tasimaNo];
  const sonra = karsilastir(yeni, rakip);
  const satir = (ad, ilk, son) => `<span>${ad} <bdi dir="ltr">${sayi(ilk)} → ${sayi(son)}</bdi></span>`;
  yaz('tasima-baslik', m('ipucu.tasima'));
  ciz('tasima-yuzler', [veren, alan].map((i) => satir(mk('kurma.yuz', { no: i + 1 }), zar[i], yeni[i])).join(''));
  ciz('tasima-sayim', [1, 0, -1].map((t) => {
    const [anahtar, ad] = TUR[t];
    return satir(mk(ad), once[anahtar], sonra[anahtar]);
  }).join(''));
  $('tasima-baska').hidden = secenekler.length < 2;
  yaz('tasima-baska', m('ipucu.baska') + ' ' + sayi(tasimaNo + 1) + '/' + sayi(secenekler.length));
  yaz('tasima-uygula', m('ipucu.tasi'));
}
$('tasima-baska').addEventListener('click', () => {
  const rakip = RAKIPLER[no].zar;
  tasimaNo = (tasimaNo + 1) % puanTasimalari(zar).length;
  tasimaCiz(rakip, karsilastir(zar, rakip));
  yaz('duyuru', $('tasima-etki').innerText);
});
$('tasima-uygula').addEventListener('click', () => {
  const tercih = puanTasimalari(zar)[tasimaNo];
  if (!tercih) return;
  degistir(tercih.yeni);
  yaz('duyuru', cumle(sayimYazisi(), m('yol.geriAlinir')));
  $('geri-al').focus();
});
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
  tasimaCiz(r, s);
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
  // Ücretsiz son rakip ilk kez geçildi: kutlama ve tam oyuna sakin bir yol. Sonraki oyunlarda yinelenmez.
  const ilkler = metin.gecti && !d.eski && sinirli() && d.no === sinir() - 1;
  $('ekran-sonuc').classList.toggle('gecti', metin.gecti); $('ekran-sonuc').classList.toggle('ilkler', ilkler);
  ciz('sonuc-karakter', karakter(d.no));
  yaz('sonuc-baslik', metin.baslik);
  yaz('sonuc-duello', m('sonuc.turlar', { siz: d.siz, rakip: d.rakip }));
  ciz('sonuc-yildiz', yildizlar(d.yildiz));
  yaz('sonuc-durum', m(metin.gecti
    ? sonuncu ? 'sonuc.sonRakip' : ilkler ? 'sonuc.ilkler' : d.eski ? 'sonuc.yineGecti' : 'sonuc.gecti'
    : d.eski ? 'sonuc.onceGecti' : 'sonuc.gecilmedi', { n: sinir() }));
  $('sonuc-tam').hidden = $('sonuc-ebeveyn').hidden = !ilkler;
  yaz('sonuc-tam', m('sonuc.devami', { n: sinir() }));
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
  const ileri = acikMi(kayit.veri, d.no + 1, sinir()) ? [`#rakip-${d.no + 2}`, m('sonuc.ileri')] : null;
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
  magaza.kapiKapat(); // Her ekran geçişinde satın alma alanı kapanır.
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
    const yer = { '#ebeveyn': 'ebeveyn', '#tam-oyun': 'tam-oyun' }[location.hash];
    if (acikEkran !== 'yol' || !location.hash) goster('yol');
    if (yer && !$(yer).closest('[hidden]')) { $(yer).scrollIntoView(); if (yer === 'tam-oyun') $(yer).focus({ preventScroll: true }); }
    return;
  }
  const degistir = (h) => { history.replaceState(null, '', h); yonlendir(); };
  if (!RAKIPLER[i] || !acikMi(kayit.veri, i, sinir())) return degistir('#yol');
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
  .then(() => { tezgahAdlandir(); hazir = true; addEventListener('hashchange', yonlendir); yonlendir(); gonder('hazir'); if (kabuk) magaza.sor(false); });
