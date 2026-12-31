// Düello akışı ve sonuç cümleleri. Ekrandan bağımsızdır. Metinler etkin dilin sözlüğünden gelir.
import { HEDEF_PUAN, at } from './oyun.js';
import { m, cumle } from './ceviri.js';

export const yeniDuello = (benim, rakip) =>
  ({ benimZar: [...benim], rakipZar: [...rakip], siz: 0, rakip: 0, atis: 0, son: null, bitti: false });

/** Bir atış yapar. Beraberlikte turu kimse almaz. */
export function atisYap(d, rastgele) {
  if (d.bitti) return d;
  d.son = at(d.benimZar, d.rakipZar, rastgele);
  d.atis++;
  if (d.son.sonuc > 0) d.siz++;
  if (d.son.sonuc < 0) d.rakip++;
  d.bitti = d.siz === HEDEF_PUAN || d.rakip === HEDEF_PUAN;
  return d;
}

// Üst sınır yalnız hep berabere kalan bir zar çiftine karşı güvencedir (0 olasılıklı döngü).
export function hepsiniAt(d, rastgele) {
  for (let i = 0; i < 10000 && !d.bitti; i++) atisYap(d, rastgele);
  return d;
}

/** Rakip yalnız plan üstünse geçilir. Düelloyu kimin aldığı bunu değiştirmez. */
export function sonucMetni(sayim, kazandi) {
  const { kazan, kaybet } = sayim;
  const gecti = kazan > kaybet;
  const oran = m('sonuc.oran', { kazan, kaybet });
  if (gecti) return { gecti, baslik: m(kazandi ? 'sonuc.iyiIyi' : 'sonuc.iyiSanssiz'), neden: cumle(oran, m('sonuc.sizBuyuk')) };
  return {
    gecti,
    baslik: m(kazandi ? 'sonuc.yetmediSansli' : 'sonuc.yetmedi'),
    neden: kazan === kaybet ? cumle(oran, m('sonuc.esit')) : cumle(oran, m(kazandi ? 'sonuc.sans' : 'sonuc.rakipBuyuk'), m('sonuc.degistir')),
  };
}

/** Yıldızın neye bağlı olduğunu söyler. Eşikler oyun.js içindeki yildiz() ile aynıdır. */
export function yildizMetni(fark, enIyi, yildiz) {
  const kural = m('yildiz.kural');
  if (yildiz === 3) return cumle(kural, m('yildiz.fark', { fark }), m('yildiz.ulasti'));
  if (yildiz === 0) return cumle(kural, m('yildiz.sifir'), m('yildiz.dahaIyi'));
  return cumle(kural, m('yildiz.fark', { fark }), m('yildiz.enBuyuk', { enIyi }), m('yildiz.esik'), m('yildiz.dahaIyi'));
}
