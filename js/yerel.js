// Yerel köprü. Oyun Android ya da iOS kabuğunda çalışıyorsa iletileri kabuğa yollar.
// Köprü yoksa hiçbir şey kırılmaz: gonder() false döner, çağıran web yedeğini kullanır.
// İleti sözleşmesi (JSON metni): {"tur":"titresim","guc":"hafif|orta|basari|hata"}, {"tur":"yazdir"},
// {"tur":"paylas","metin":"…"}, {"tur":"dil","kod":"de"}, {"tur":"disBaglanti","adres":"…"}, {"tur":"hazir"},
// {"tur":"magaza","is":"durum|kapi|al|geriYukle"}. kapi: kabuk ebeveyn sorusunu gösterir. Yanıtı kapiAcildi ya da kapiIptal olayıdır. iptal yalnız al ve geriYukle işine aittir. Kabuk mağaza yanıtını window.zarMagaza(nesne) ile verir:
// {"durum":"acik|kapali|bilinmiyor","fiyat":"mağazanın yazdığı metin"|null,"olay":null|"kapiAcildi"|"kapiIptal"|"alindi"|"geriYuklendi"|"bulunamadi"|"iptal"|"bekliyor"|"hata"|"magazaYok"}
const KOPRU_ADI = 'ZarYerel';
const TITRESIM_YEDEGI = { hafif: 10, orta: 20, basari: [10, 40, 20], hata: [30, 40, 30] };

/** Kabuğun ileti alıcısını bulur. Android: window.ZarYerel. iOS: window.webkit.messageHandlers.ZarYerel. */
function alici(w) {
  try {
    const android = w?.[KOPRU_ADI];
    if (typeof android?.postMessage === 'function') return (metin) => android.postMessage(metin);
    const ios = w?.webkit?.messageHandlers?.[KOPRU_ADI];
    if (typeof ios?.postMessage === 'function') return (metin) => ios.postMessage(metin);
  } catch { /* Erişim kapalı. Köprü yok sayılır. */ }
  return null;
}
/** Sayfa web sitesinde mi? Uygulama kabuğu ve tarayıcı eklentisi site sayılmaz. Satış sayfaları yalnız sitededir. */
export const sitedeMi = (kabuk, protokol) => !kabuk && /^https?:$/.test(protokol);
export const kopruVarMi = (w = globalThis) => alici(w) !== null;

/** İletiyi kabuğa yollar. Köprü yoksa ya da ileti gitmezse false döner. */
export function gonder(tur, veri = {}, w = globalThis) {
  const yolla = alici(w);
  if (!yolla) return false;
  try { yolla(JSON.stringify({ tur, ...veri })); return true; } catch { return false; }
}

/** Kabuğu bulur: önce adresteki ?kabuk=android|ios, yoksa köprünün kendisi. Adres bozulsa da uygulama web sayılmaz. */
export function kabukOku(arama = '', w = globalThis) {
  const k = new URLSearchParams(arama).get('kabuk');
  if (k === 'android' || k === 'ios') return k;
  return !kopruVarMi(w) ? null : typeof w[KOPRU_ADI]?.postMessage === 'function' ? 'android' : 'ios';
}

/** Titreşim. Kullanıcı hareketi azaltmak istiyorsa hiç gönderilmez. Köprü yoksa tarayıcının titreşimi denenir. */
export function titret(guc, w = globalThis) {
  try {
    if (w.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if (gonder('titresim', { guc }, w)) return true;
    return typeof w.navigator?.vibrate === 'function' ? Boolean(w.navigator.vibrate(TITRESIM_YEDEGI[guc] ?? 0)) : false;
  } catch { return false; }
}

/** Paketin dışına çıkan adres mi? Paketteki sayfalar göreli bağlantıdır ve aynı kökte kalır. */
export function disAdresMi(adres, kok) {
  try { const u = new URL(adres, kok); return u.protocol === 'mailto:' || u.protocol === 'tel:' || u.origin !== new URL(kok).origin; } catch { return false; }
}

/** Kabuk içinde dış bağlantıyı doğrudan açmaz, kabuğa bildirir. Tarayıcıda bağlantı olduğu gibi kalır. */
export function disBaglantilariBagla(w = globalThis) {
  w.document.addEventListener('click', (o) => {
    const a = o.target.closest?.('a[href]');
    if (a && disAdresMi(a.href, w.location.href) && gonder('disBaglanti', { adres: a.href }, w)) o.preventDefault();
  });
}
