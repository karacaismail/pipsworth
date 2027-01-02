// Bütün çizimler: zar yüzleri, işaretler ve rakipler. Renkler css/temel.css içindeki "r-" sınıflarından gelir.
import { YUZ_SAYISI } from './oyun.js';
import { m, mk, sayi, kacis } from './ceviri.js';

const o = (x, y, r, c = 'koyu') => `<circle cx="${x}" cy="${y}" r="${r}" class="r-${c}"/>`;
const e = (x, y, a, b, c, don = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" class="r-${c}"${don ? ` transform="rotate(${don} ${x} ${y})"` : ''}/>`;
const k = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="r-${c}"/>`;
const p = (d, c) => `<path d="${d}" class="r-${c}"/>`;
const c = (d, w = 4, renk = 'koyu') => `<path d="${d}" class="c-${renk}" stroke-width="${w}"/>`;
const ayna = (s) => s + `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
const kafa = (renk) => k(24, 30, 72, 66, 20, renk);

/* Her rakip zar biçimli bir kafadır, gözleri de zar noktasıdır. Kartondan kesilmiş taş gibi durur. */
const KARAKTERLER = [
  // Uykucu Ayı
  ayna(o(30, 38, 13, 'kahve') + o(30, 38, 6, 'bej')) + kafa('kahve') + p('M34 34Q54 0 98 16Q86 22 86 34Z', 'mavi') + k(29, 29, 62, 10, 5, 'krem') + o(100, 18, 8, 'krem')
    + e(60, 78, 19, 13, 'bej') + e(60, 71, 7, 5, 'koyu') + ayna(c('M37 58q7 7 14 0')) + e(60, 84, 4, 3.5, 'koyu'),
  // Dalgın Baykuş
  ayna(p('M25 56L22 14L54 32Z', 'toprak')) + kafa('toprak') + ayna(o(43, 58, 18, 'krem')) + o(38, 53, 8) + o(83, 65, 8) + p('M53 70h14l-7 14z', 'sari')
    + ayna(c('M34 88q5 5 10 0', 3, 'kahve')) + c('M50 90q5 5 10 0q5 5 10 0', 3, 'kahve'),
  // Zıpır Tavşan
  k(35, 2, 19, 48, 9, 'pembe') + k(41, 9, 7, 32, 3.5, 'krem') + p('M66 42V20Q66 8 78 8L102 16Q110 24 100 30L85 28V42Z', 'pembe') + kafa('pembe')
    + ayna(o(42, 58, 6)) + p('M54 68h12l-6 7z', 'kirmizi') + k(52, 79, 16, 13, 3, 'krem') + c('M60 75v17', 2.5) + ayna(e(34, 74, 6, 4, 'mercan')),
  // Meraklı Rakun
  ayna(p('M26 52L26 18Q42 18 54 34Z', 'gri') + p('M32 40L32 26Q40 27 46 34Z', 'koyu')) + kafa('gri')
    + p('M24 54Q42 42 60 56Q78 42 96 54V70Q80 80 66 68H54Q40 80 24 70Z', 'koyu') + ayna(o(42, 61, 8, 'krem')) + o(44, 61, 4) + o(80, 61, 4.5) + e(60, 82, 15, 10, 'krem') + e(60, 77, 6, 4, 'koyu')
    + c('M92 74L108 98', 8, 'kahve') + `<circle cx="79" cy="61" r="16" class="c-sari" stroke-width="6"/>`,
  // Cimri Sincap
  p('M74 100Q122 104 118 52Q114 16 84 20Q70 24 76 38Q96 36 94 60Q92 80 74 82Z', 'toprak') + p('M20 48L18 16L42 34Z', 'turuncu') + p('M84 48L86 16L62 34Z', 'turuncu') + k(16, 32, 72, 64, 20, 'turuncu')
    + o(38, 56, 6) + o(68, 56, 6) + c('M28 45l16 3M78 45l-16 3') + e(53, 68, 5, 4, 'koyu') + c('M44 76q9 7 18 0', 3) + p('M37 98Q38 118 53 122Q68 118 69 98Z', 'bej') + c('M53 92v-6', 5, 'kahve') + k(32, 90, 42, 12, 6, 'kahve') + e(32, 103, 9, 8, 'toprak') + e(74, 103, 9, 8, 'toprak'),
  // İnatçı Keçi
  ayna(p('M46 38Q42 2 8 6Q2 8 6 16Q26 18 28 44Z', 'kahve') + e(17, 56, 14, 7, 'acikgri', 18)) + p('M46 90L60 118L74 90Z', 'gri') + kafa('acikgri')
    + ayna(o(42, 60, 9, 'sari') + k(35, 58, 14, 5, 2, 'koyu') + c('M30 46L52 52', 5)) + e(60, 82, 20, 12, 'krem') + p('M52 74h16l-8 8z', 'pembe') + c('M60 82v4M52 88q8 -4 16 0', 3),
  // Kurnaz Tilki
  ayna(p('M24 58L20 8L56 32Z', 'turuncu') + p('M27 32L25 17L38 24Z', 'koyu')) + kafa('turuncu') + p('M24 64Q46 62 60 80Q74 62 96 64V76Q96 96 76 96H44Q24 96 24 76Z', 'krem')
    + ayna(p('M34 55H52Q52 65 43 65Q34 65 34 55Z', 'koyu') + c('M31 54H54')) + e(60, 80, 7, 5, 'koyu') + c('M60 86Q68 94 78 86', 3.5),
  // Merdivenci Maymun
  ayna(o(20, 62, 15, 'kahve') + o(20, 62, 8, 'bej')) + p('M50 34Q46 14 60 20Q62 8 72 16Q66 22 70 34Z', 'kahve') + kafa('kahve') + ayna(o(46, 56, 15, 'bej')) + e(60, 78, 28, 15, 'bej') + ayna(o(46, 57, 5.5) + o(56, 71, 2)) + p('M42 78H78Q74 91 60 91Q46 91 42 78Z', 'koyu') + k(48, 78, 24, 5, 1, 'krem'),
  // Yarım Ay Kedi
  p('M24 56L22 12L54 32Z', 'gece') + p('M96 56L98 12L66 32Z', 'sari') + kafa('sari') + p('M60 30H44Q24 30 24 50V76Q24 96 44 96H60Z', 'gece')
    + e(43, 62, 7, 9, 'sari') + e(77, 62, 7, 9, 'koyu') + e(43, 62, 2.5, 7, 'koyu') + e(77, 62, 2.5, 7, 'krem') + p('M54 73h12l-6 7z', 'pembe') + p('M62 36a10 10 0 1 0 6 14a8 8 0 0 1 -6 -14z', 'krem') + c('M60 80v4', 3, 'pembe') + c('M12 72l16 3M12 86l16 -3', 3, 'gece') + c('M108 72l-16 3M108 86l-16 -3', 3, 'toprak'),
  // Tek Atış Şahin
  p('M40 34Q38 12 54 18Q58 4 68 14Q82 8 80 34Z', 'kahve') + kafa('toprak') + p('M24 76Q42 72 60 88Q78 72 96 76Q96 96 76 96H44Q24 96 24 76Z', 'krem') + ayna(o(42, 60, 10, 'sari') + o(44, 60, 5) + p('M25 42L58 56V48Q44 38 28 34Z', 'koyu')) + p('M47 66Q60 54 73 66Q78 84 62 98Q64 82 47 78Z', 'sari') + c('M50 74h18', 3, 'kahve'),
  // Dengeli Penguen
  `<g transform="rotate(12 62 16)">${k(48, 2, 28, 28, 7, 'kirmizi')}${o(56, 10, 3, 'krem')}${o(68, 22, 3, 'krem')}${o(62, 16, 3, 'krem')}</g>` + ayna(p('M26 62Q6 74 10 96Q22 94 28 84Z', 'gece')) + kafa('gece') + ayna(o(45, 62, 17, 'krem')) + p('M36 74Q60 60 84 74V80Q80 96 60 96Q40 96 36 80Z', 'krem') + ayna(o(46, 60, 5.5) + e(35, 76, 5, 3.5, 'pembe')) + p('M48 70Q60 62 72 70Q66 82 60 82Q54 82 48 70Z', 'turuncu'),
  // Kalabalık Karınca
  ayna(c('M46 34Q44 14 28 10', 5, 'bordo') + o(26, 10, 6, 'bordo')) + kafa('bordo') + ayna(o(43, 58, 12, 'krem') + o(46, 60, 6)) + ayna(p('M56 88Q44 84 42 96Q50 104 58 98Z', 'turuncu')) + c('M50 78q10 6 20 0', 4, 'krem')
    + ayna(c('M10 76L6 66M18 76L20 66', 3, 'koyu') + o(14, 90, 14, 'mercan') + o(9, 88, 3) + o(18, 88, 3) + c('M10 96h7', 2.5)),
  // Sabırlı Kaplumbağa
  p('M6 94Q4 16 60 14Q116 16 114 94Q114 102 104 102H16Q6 102 6 94Z', 'orman') + ayna(p('M30 34L48 26L52 44L34 52Z', 'yesil') + p('M14 62L28 56L30 80L12 84Z', 'yesil')) + k(32, 50, 56, 56, 20, 'fistik')
    + ayna(o(46, 72, 6) + c('M38 65h15', 4)) + c('M48 88Q60 97 72 88') + ayna(e(39, 84, 4, 3, 'yesil')),
  // Gölge Yarasa
  ayna(p('M34 50Q20 26 0 34Q8 50 4 74Q14 66 20 78Q26 70 34 84Z', 'gece') + p('M28 52L30 10L54 34Z', 'gece') + p('M34 36L35 23L44 33Z', 'pembe')) + kafa('gece') + ayna(o(43, 60, 9, 'sari') + o(45, 61, 4.5)) + e(60, 72, 5, 3.5, 'pembe') + c('M42 80Q60 90 78 80', 3.5, 'krem') + ayna(p('M47 83L55 86L50 94Z', 'krem')),
  // Üçlü Ahtapot
  k(18, 66, 15, 42, 7, 'mercan') + k(35, 66, 15, 50, 7, 'mercan') + k(52.5, 66, 15, 44, 7, 'mercan') + k(70, 66, 15, 50, 7, 'mercan') + k(87, 66, 15, 42, 7, 'mercan') + k(18, 12, 84, 74, 32, 'mercan')
    + o(60, 22, 5.5, 'bordo') + o(48, 34, 5.5, 'bordo') + o(72, 34, 5.5, 'bordo') + ayna(o(42, 56, 10, 'krem') + o(44, 57, 5)) + e(60, 74, 6, 5, 'koyu') + ayna(o(25.5, 98, 3, 'krem') + o(42.5, 104, 3, 'krem')),
  // Usta Kunduz
  e(99, 82, 14, 26, 'toprak', 24) + c('M92 74l18 10M88 86l18 10M106 68l-14 32', 2.5, 'kahve') + ayna(o(27, 46, 9, 'kahve')) + kafa('kahve') + p('M28 42Q30 12 60 12Q90 12 92 42Z', 'sari') + k(52, 8, 16, 34, 5, 'turuncu') + k(20, 38, 80, 9, 4.5, 'sari')
    + ayna(o(42, 60, 6)) + e(60, 74, 21, 11, 'bej') + e(60, 69, 7, 5, 'koyu') + k(49, 82, 22, 19, 4, 'krem') + c('M60 82v19', 2.5),
  // Sakin Fil
  ayna(e(17, 56, 17, 28, 'mavigri') + e(18, 57, 9, 18, 'pembe')) + kafa('mavigri') + ayna(o(40, 58, 5.5) + c('M33 50q7 -4 14 0', 3.5)) + ayna(p('M40 82Q36 100 48 104Q46 92 50 84Z', 'krem')) + c('M60 66V94Q60 110 76 108', 20, 'mavigri') + c('M52 74q8 4 16 0M52 84q8 4 16 0M53 94q8 4 15 0', 3, 'gece'),
  // İkiz Panda
  o(12, 44, 9) + o(48, 42, 9) + k(2, 42, 58, 56, 17, 'beyaz') + e(18, 66, 8, 10, 'koyu', 20) + e(43, 66, 8, 10, 'koyu', -20) + o(19, 65, 3.5, 'krem') + o(42, 65, 3.5, 'krem') + e(31, 78, 5, 3.5, 'koyu') + c('M25 86q6 4 12 0', 3)
    + o(72, 26, 9, 'beyaz') + o(108, 28, 9, 'beyaz') + k(60, 26, 58, 56, 17, 'koyu') + e(76, 50, 8, 10, 'beyaz', 20) + e(101, 50, 8, 10, 'beyaz', -20) + o(77, 49, 3.5) + o(100, 49, 3.5) + e(89, 62, 5, 3.5, 'beyaz') + c('M83 70q6 4 12 0', 3, 'krem'),
  // Gizemli Kurt
  p('M8 108Q0 12 60 4Q120 12 112 108Q86 116 60 114Q34 116 8 108Z', 'mavi') + ayna(p('M30 56L30 20L54 38Z', 'mavigri')) + p('M28 50Q28 34 44 34H76Q92 34 92 50V74L98 80L88 84L90 94L76 92Q60 104 44 92L30 94L32 84L22 80L28 74Z', 'mavigri') + p('M60 60L78 84Q60 104 42 84Z', 'acikgri') + ayna(p('M34 58L54 64Q48 72 38 68Z', 'sari') + o(46, 65, 3)) + e(60, 78, 7, 5, 'koyu') + c('M60 83v5M50 90q10 4 20 0', 3),
  // Zar Ustası
  p('M28 34L22 6L42 18L60 0L78 18L98 6L92 34Z', 'sari') + o(60, 18, 5, 'kirmizi') + ayna(o(38, 25, 3.5, 'mavi')) + k(20, 30, 80, 76, 20, 'beyaz') + `<rect x="20" y="30" width="80" height="76" rx="20" class="c-koyu" stroke-width="4"/>` + ayna(o(41, 56, 8) + o(43, 54, 2.5, 'krem') + c('M30 44Q40 36 50 43', 5)) + o(60, 66, 5, 'kirmizi') + p('M60 74Q48 68 40 78Q32 86 22 78Q24 98 44 96Q56 94 60 84Q64 94 76 96Q96 98 98 78Q88 86 80 78Q72 68 60 74Z', 'koyu'),
];
const SIZ = kafa('mavi') + ayna(o(42, 56, 6, 'krem')) + c('M42 74Q60 90 78 74', 5, 'krem') + p('M20 44Q22 14 60 14Q98 14 100 44Z', 'sari') + o(60, 14, 6, 'kirmizi');

const taslak = (ic) => `<svg class="karakter" viewBox="-6 -8 132 134" aria-hidden="true" focusable="false"><g class="kesim">${ic}</g><g class="boya">${ic}</g></svg>`;
export const karakter = (i) => taslak(KARAKTERLER[i]);
export const oyuncu = () => taslak(SIZ);

/* 3x3 yuva. Sıra: sol üstten sağ alta. */
const NOKTA = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 2, 3, 4, 5, 6, 8], [0, 1, 2, 3, 5, 6, 7, 8], [0, 1, 2, 3, 4, 5, 6, 7, 8]];
/** Bir zar yüzü. etiket verilirse ekran okuyucu onu okur, yoksa yüz süs sayılır. */
export function yuz(n, etiket) {
  const ad = etiket ? `role="img" aria-label="${kacis(etiket)}"` : 'aria-hidden="true"';
  return `<svg class="yuz" viewBox="0 0 60 60" ${ad} focusable="false"><rect class="yuz-govde" x="1.5" y="1.5" width="57" height="57" rx="13"/>${NOKTA[n].map((i) => `<circle class="yuz-nokta" cx="${15 + (i % 3) * 15}" cy="${15 + Math.floor(i / 3) * 15}" r="6"/>`).join('')}</svg>`;
}
export const yuzler = (zar) => zar.map((n) => `<span class="yuz-kutu">${yuz(n)}<b>${sayi(n)}</b></span>`).join('');
export const zarEtiketi = (zar) => m('zar.etiket', { yuzler: zar.map(sayi).join(', ') });

const YILDIZ = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';
export const yildizlar = (n) => `<span class="yildizlar">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${i <= n ? 'dolu' : 'bos'}"><path d="${YILDIZ}"/></svg>`).join('')}<span class="gizli-yazi">${mk('yildiz.sayi', { n })}</span></span>`;
export const kilit = () => '<svg class="kilit" viewBox="0 0 24 24" aria-hidden="true"><path class="c-koyu" stroke-width="3" d="M7.5 11V7.5a4.5 4.5 0 0 1 9 0V11"/><rect class="r-koyu" x="4" y="10.5" width="16" height="11.5" rx="3"/></svg>';

/** Tam oyunun simgesi: kapaklı oyun kutusu. Kilitten biçimiyle ayrılır. */
export const kutu = () => '<svg class="kutu" viewBox="0 0 24 24" aria-hidden="true"><rect class="r-koyu" x="1.5" y="3.5" width="21" height="6" rx="1.5"/><path class="r-koyu" d="M3.5 11h17v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><circle class="r-krem" cx="8.5" cy="18.4" r="1.6"/><circle class="r-krem" cx="12" cy="16.2" r="1.6"/><circle class="r-krem" cx="15.5" cy="14" r="1.6"/></svg>';

const ISARET = { 1: 'M5 12.5l4.8 5L19.5 7', 0: 'M5.5 9h13M5.5 15.5h13', '-1': 'M6.5 6.5l11 11M17.5 6.5l-11 11' };
export const isaret = (s) => `<svg class="isaret" viewBox="0 0 24 24" aria-hidden="true"><path d="${ISARET[s]}"/></svg>`;

/** Kapalı zarın açılımı. Ölçüler milimetredir. Yedi kulak, küpün yedi yapışma kenarına denk gelir. */
export function acilim(s = 38, t = 9) {
  const kare = [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]];
  const y0 = s, y1 = 2 * s, u = 5;
  const kulaklar = [0, 2, 3].flatMap((x) => [
    `M${x * s} ${y0}l${u} ${-t}h${s - 2 * u}l${u} ${t}`, `M${x * s} ${y1}l${u} ${t}h${s - 2 * u}l${u} ${-t}`,
  ]).concat(`M${4 * s} ${y0}l${t} ${u}v${s - 2 * u}l${-t} ${u}`);
  const yuva = kare.map(([x, y]) => Array.from({ length: 9 }, (_, i) => `<circle cx="${x * s + s * (0.25 + 0.25 * (i % 3))}" cy="${y * s + s * (0.25 + 0.25 * Math.floor(i / 3))}" r="3.1"/>`).join('')).join('');
  const kes = `M0 ${y0}V${y1}M${s} ${y0}V0H${2 * s}V${y0}M${s} ${y1}V${3 * s}H${2 * s}V${y1}`;
  const katla = `M0 ${y0}H${4 * s}M0 ${y1}H${4 * s}M${s} ${y0}V${y1}M${2 * s} ${y0}V${y1}M${3 * s} ${y0}V${y1}M${4 * s} ${y0}V${y1}`;
  return `<svg class="acilim" viewBox="-1 -1 ${4 * s + t + 2} ${3 * s + 2}" role="img" aria-label="${mk('zar.acilim', { yuz: YUZ_SAYISI })}"><g class="kulak">${kulaklar.map((d) => `<path d="${d}"/>`).join('')}</g><path class="kes" d="${kes}"/><path class="katla" d="${katla}"/><g class="yuva">${yuva}</g></svg>`;
}
