// Tam oyun: ücretsiz sınır, cihazdaki satın alma durumu ve mağaza akışı. Ekrandan bağımsızdır.
// Ödemeyi ve yetişkin sorusunu kabuk yürütür. Buraya yalnız sonuç gelir (ileti sözleşmesi js/yerel.js içindedir).
import { RAKIPLER } from './rakipler.js';

/** Satın almadan oynanan rakip sayısı. */
export const UCRETSIZ_RAKIP = 5;
/** Mağaza bu sürede yanıt vermezse "ulaşılamıyor" denir. Yalnız durum sorusunda geçerlidir, satın alırken süre tutulmaz. */
export const YANIT_SURESI = 5000;
const ANAHTAR = 'zar-ustasi-tam', ONAY_ANAHTARI = 'zar-ustasi-onay';

/** Oynanabilen rakip sayısı. Kilidi kabukta satın alma, webde js/site.js içindeki WEB_TAM açar. */
export const sinirBul = ({ kabuk, tam, webTam }) => ((kabuk ? tam : webTam) ? RAKIPLER.length : UCRETSIZ_RAKIP);

/**
 * Son bilinen durum ilerlemeden ayrı durur. Böylece internetsiz açılışta ve ilerleme silinince tam oyun sürer.
 * Bekleyen ödeme onayı da ayrı durur. iOS bunu uygulamaya sonradan söylemez.
 */
export function tamKaydi(depo) {
  const oku = (a) => { try { return depo.getItem(a); } catch { return null; } };
  const yaz = (a, v) => { try { if (v) depo.setItem(a, v); else depo.removeItem(a); } catch { /* Depo kapalı. Durum bu açılışta bellekte durur. */ } };
  let tam = oku(ANAHTAR) === 'acik', onay = oku(ONAY_ANAHTARI) === '1';
  return {
    oku: () => tam, onay: () => onay,
    isle: (durum) => { if (durum === 'acik' || durum === 'kapali') { tam = durum === 'acik'; yaz(ANAHTAR, tam && 'acik'); } },
    onayYaz: (evet) => { if (evet !== onay) { onay = evet; yaz(ONAY_ANAHTARI, evet && '1'); } },
  };
}

/**
 * Mağaza akışı.
 * asama: yukleniyor, hazir, yok (ulaşılamıyor), suruyor, belirsiz (iş başladı, sonuç gelmedi),
 * bekliyor (ödeme onayı), denetleniyor (sonuç ya da onay soruluyor), tam.
 * kapi: kapali, soruluyor, acik. Ebeveyn kapısı geçilmeden al ve geriYukle çalışmaz. Soruyu yalnız kapiAcildi ve kapiIptal olayı bitirir.
 * mesaj: null, hata, bulunamadi, iptal, kapiIptal, geriIptal, yok. is: süren iş, al ya da geriYukle.
 * degisti(durum, duyur): duyur kullanıcının başlattığı işte, mağaza olayında ve alan açıkken aşama değişince true olur.
 */
export function magazaKur({ kayit, gonder, degisti, zamanla = setTimeout, birak = clearTimeout }) {
  const d = { tam: kayit.oku(), asama: kayit.oku() ? 'tam' : kayit.onay() ? 'bekliyor' : 'yukleniyor', kapi: 'kapali', fiyat: null, mesaj: null, is: null };
  let sayac = null, istendi = false, sonDurum = null;
  let bekleme = null, gizli = false; // Süren işin sonucunu bekleme sayacı. Sayfa gizli mi?
  const SONUCSUZ = ['suruyor', 'belirsiz', 'denetleniyor'];
  let sonIs = null; // Kabuktan sonucu gelmeyen son iş. Denetlemeden sonra gelen sonuç da ona aittir.
  const sayaciBirak = () => { if (sayac !== null) birak(sayac); sayac = null; };
  const beklemeyiBirak = () => { if (bekleme !== null) birak(bekleme); bekleme = null; };
  /** Alan açıkken aşama değişirse her zaman duyurulur. Alan kapalıyken açılış sessizdir. */
  const gec = (asama, mesaj = null, duyur = istendi, acikti = d.kapi === 'acik') => {
    const degisen = acikti && asama !== d.asama;
    if (asama !== 'suruyor') beklemeyiBirak();
    if (!SONUCSUZ.includes(asama)) d.is = null;
    d.asama = asama; d.mesaj = mesaj; degisti(d, duyur || degisen);
  };
  /** Mağaza penceresi kapanmış olabilir ama sonuç gelmedi. Kısa bir süre daha beklenir, sonra denetleme çıkışı verilir. */
  const sonucuBekle = () => { if (d.asama === 'suruyor' && !gizli && bekleme === null) bekleme = zamanla(() => { bekleme = null; gec('belirsiz', null, true); }, YANIT_SURESI); };
  /** İş yokken durulacak aşama. Bilinmeyen durumda fiyat olsa bile satın alma açılmaz. */
  const dur = () => (kayit.onay() ? 'bekliyor' : sonDurum === 'kapali' && d.fiyat ? 'hazir' : 'yok');
  const ulasilamadi = () => { const asama = d.is ? 'belirsiz' : kayit.onay() ? 'bekliyor' : 'yok'; gec(asama, asama !== 'yok' && istendi ? 'yok' : null); };

  function sor(kullanici) {
    if (d.asama === 'suruyor' || d.asama === 'denetleniyor') return;
    sayaciBirak(); istendi = kullanici;
    const gitti = gonder('durum');
    if (d.tam) return;
    if (!gitti) return ulasilamadi();
    sayac = zamanla(() => { sayac = null; ulasilamadi(); istendi = false; }, YANIT_SURESI);
    if (d.is || (kayit.onay() && kullanici)) gec('denetleniyor'); else if (!kayit.onay()) gec('yukleniyor');
  }
  function kapiKapat() {
    if (d.asama === 'suruyor' || (d.kapi === 'kapali' && !d.mesaj)) return;
    d.kapi = 'kapali'; d.mesaj = null; degisti(d, false);
  }
  function baslat(is) {
    sayaciBirak(); istendi = true;
    if (!gonder(is)) return ulasilamadi();
    d.is = sonIs = is; gec('suruyor');
  }
  return {
    durum: d, sor,
    al: () => { if (d.kapi === 'acik' && d.asama === 'hazir') baslat('al'); },
    geriYukle: () => { if (d.kapi === 'acik' && !d.tam && !SONUCSUZ.includes(d.asama)) baslat('geriYukle'); },
    /** Onay verilmediyse yetişkin beklemeyi bitirir. Kabuk bekleyen ödemeyi hâlâ görüyorsa bekleme geri gelir. */
    onayBirak: () => { if (d.kapi === 'acik' && d.asama === 'bekliyor') { kayit.onayYaz(false); sor(true); } },
    kapiIste: () => {
      if (d.tam || d.kapi !== 'kapali') return;
      const gitti = gonder('kapi');
      if (gitti) d.kapi = 'soruluyor';
      gec(d.asama, gitti ? null : 'yok', !gitti);
    },
    /** Ekrandan ayrılınca ve uygulama arka plana geçince çağrılır. Eski sonuç yazısı da gider. Satın alma penceresi açıkken alan kapanmaz. */
    kapiKapat,
    /** Sayfa gizlendi ya da öne geldi. Öne gelince süren işin sonucu beklenir. */
    sayfa: (gizlendi) => { gizli = gizlendi; if (gizli) { beklemeyiBirak(); kapiKapat(); } else sonucuBekle(); },
    gelen(n) {
      if (!n || typeof n !== 'object' || Array.isArray(n)) return;
      const olay = typeof n.olay === 'string' ? n.olay : null;
      // Kabuk "kapali" durumunu yalnız mağaza yanıt verince yollar. Fiyat o zaman da yoksa ürün satılmıyordur, eski fiyat silinir.
      // "bilinmiyor" geçicidir ve fiyatsız gelebilir. Satın almayı zaten kapatır, fiyatı silmez.
      const fiyat = typeof n.fiyat === 'string' ? n.fiyat.trim() : '';
      if (fiyat || n.durum === 'kapali') d.fiyat = fiyat || null;
      const eskiTam = d.tam, kapiAcikti = d.kapi === 'acik';
      sonDurum = n.durum; kayit.isle(n.durum); d.tam = kayit.oku();
      // Onay bekleme bilgisi açılışta da gelebilir. Yalnız kullanıcı istediyse duyurulur.
      const duyur = istendi || (olay !== null && olay !== 'bekliyor');
      if (d.tam) {
        sayaciBirak(); kayit.onayYaz(false); d.kapi = 'kapali'; sonIs = null;
        if (!eskiTam || d.asama !== 'tam') { gec('tam', null, duyur, kapiAcikti); istendi = false; }
        return;
      }
      if (olay === 'kapiAcildi' || olay === 'kapiIptal') {
        d.kapi = olay === 'kapiAcildi' ? 'acik' : 'kapali';
        // Soru ekrandayken biten eski işin sonucu silinmez. Sonucu gelmeyen iş varsa aşama da değişmez, satın alma açılmaz.
        const mesaj = d.mesaj ?? (olay === 'kapiIptal' ? 'kapiIptal' : null);
        if (SONUCSUZ.includes(d.asama)) return gec(d.asama, mesaj, true);
        // Fiyat hâlâ yoldaysa yükleme sürer. Süre dolunca sayaç karar verir.
        const bekle = sayac !== null && dur() === 'yok';
        if (!bekle) sayaciBirak();
        return gec(bekle ? d.asama : dur(), mesaj, true);
      }
      // Olaysız ileti süren işi bitirmez. Sonuç belirsizse yalnız yetişkinin istediği denetleme satın almayı yeniden açar.
      if (!olay && (d.asama === 'suruyor' || d.asama === 'belirsiz')) return sonucuBekle();
      const geri = (d.is ?? sonIs) === 'geriYukle';
      sayaciBirak();
      if (olay) sonIs = null;
      if (olay === 'bekliyor') kayit.onayYaz(true);
      else if ((olay === 'iptal' || olay === 'hata') && !geri) kayit.onayYaz(false);
      // Mağaza "alındı" dedi ama durum açık değil. Kilidi yalnız durum açar, bu yüzden durum yeniden sorulur.
      if (olay === 'alindi' || olay === 'geriYuklendi') { beklemeyiBirak(); d.is = null; d.asama = 'yukleniyor'; return sor(true); }
      const asama = olay === 'magazaYok' && !kayit.onay() ? 'yok' : dur();
      if (gizli) d.kapi = 'kapali'; // İş sayfa gizliyken bitti. Dönen kişi çocuk olabilir, yalnız sonuç yazısı kalır.
      const mesaj = olay === 'iptal' && geri ? 'geriIptal' : ['hata', 'bulunamadi', 'iptal'].includes(olay) ? olay
        : olay === 'magazaYok' && asama === 'bekliyor' ? 'yok'
          : !olay && !istendi ? d.mesaj : null; // Kendiliğinden gelen ileti sonucu silmez.
      gec(asama, mesaj, duyur);
      istendi = false;
    },
  };
}
