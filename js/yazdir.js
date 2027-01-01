import { RAKIPLER } from './rakipler.js';
import { karakter, yuz, acilim } from './cizim.js';
import { m, mk, ml, sayi, duz, kacis } from './ceviri.js';
import { dilBaslat } from './sayfa.js';
import { gonder } from './yerel.js';
import './klavye.js';

// Bedava deneme seti: ilk 3 rakip, 1 zar açılımı, 1 tablo.
const KART_SAYISI = 3;

const $ = (id) => document.getElementById(id);
const liste = (anahtar) => ml(anahtar).map((s) => `<li>${kacis(s)}</li>`).join('');
const yuzTablosu = (i) => `<table class="yuzler"><caption class="gizli-yazi">${mk('baski.yuzler', { ad: ml('rakip.ad')[i] })}</caption>
  <tr><th scope="row">${mk('baski.zar')}</th>${RAKIPLER[i].zar.map((_, j) => `<th scope="col">${sayi(j + 1)}</th>`).join('')}</tr>
  <tr><th scope="row">${mk('baski.yuz')}</th>${RAKIPLER[i].zar.map((n) => `<td>${yuz(n, m('baski.nokta', { n }))}</td>`).join('')}</tr></table>`;

/** Bütün seti etkin dille çizer. Dil değişince yeniden çağrılır. */
function ciz() {
  const adlar = ml('rakip.ad'), dersler = ml('rakip.ders'), harf = ml('baski.harf');
  document.title = duz(m('baski.baslik'));
  $('hazirlik').innerHTML = liste('baski.hazirlik');
  $('adimlar').innerHTML = liste('baski.oyun');
  $('ornek').innerHTML = yuzTablosu(0);
  $('kartlar').innerHTML = RAKIPLER.slice(0, KART_SAYISI).map((_, i) => `<article class="kart"><div class="kart-resim">${karakter(i)}</div>
  <div><h3><span>${sayi(i + 1)}</span> ${kacis(adlar[i])}</h3><p>${kacis(dersler[i])}</p></div>${yuzTablosu(i)}</article>`).join('');
  $('acilimlar').innerHTML = acilim();
  $('tablo-soz').textContent = m('baski.tabloSoz', { k: harf[0], b: harf[1], y: harf[2] });
  $('anahtar').innerHTML = ml('baski.anahtar').map((s, i) => `<span><b>${kacis(harf[i])}</b> ${kacis(s)}</span>`).join('');
  const bos = '<td></td>'.repeat(6);
  $('tablolar').innerHTML = `<div class="tablo-sayfa"><table class="bos-tablo"><caption>${mk('baski.rakipSatiri')} <span></span></caption>
  <tr><th class="kose">${mk('ortak.siz')} / ${mk('ortak.rakip')}</th>${bos.replaceAll('td', 'th')}</tr>${`<tr><th></th>${bos}</tr>`.repeat(6)}</table>
  <ul>${['ortak.kazanma', 'ortak.beraberlik', 'ortak.kaybetme'].map((a) => `<li>${mk(a)} <span></span></li>`).join('')}<li>${mk('baski.toplam')} <b>${sayi(36)}</b></li></ul></div>`;
}
$('kapak-resim').innerHTML = [0, 3, 6, 5, 7, 8, 9, 10, 11, 13, 12, 14, 15, 16, 19].map(karakter).join('');
// Kabukta yazdırmayı kabuk yapar. Tarayıcıda yazdırma penceresi açılır.
$('yazdir').addEventListener('click', () => { if (!gonder('yazdir')) print(); });

const hazir = async () => { await document.fonts.ready; document.documentElement.dataset.hazir = '1'; };
dilBaslat(ciz).then(() => { ciz(); if (document.readyState === 'complete') hazir(); else addEventListener('load', hazir); });
