// Durağan sayfalar (gizlilik bildirimi) için küçük yardımcı. Metin JavaScript olmadan da okunur.
// Klavye odağı modunu açar, uygulama kabuğunda dış bağlantıyı kabuğa bildirir, kabuk ve dil parametresini iç bağlantılara taşır.
import { kabukOku, sitedeMi, disBaglantilariBagla } from './yerel.js';
import { dilBul } from './diller.js';
import './klavye.js';

const eski = new URLSearchParams(location.search);
const kabuk = kabukOku(location.search), dil = dilBul(eski.get('dil'));
if (kabuk) document.documentElement.dataset.kabuk = kabuk;
if (!sitedeMi(kabuk, location.protocol)) document.documentElement.dataset.paket = '';
const tasinan = new URLSearchParams();
if (kabuk) tasinan.set('kabuk', kabuk);
if (dil) tasinan.set('dil', dil);
if ([...tasinan].length) for (const a of document.querySelectorAll('a[data-ic]')) a.setAttribute('href', `${a.getAttribute('href').split('?')[0]}?${tasinan}`);
disBaglantilariBagla();
