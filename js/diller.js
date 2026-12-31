// Desteklenen diller ve dil seçme kuralı. Ekrandan bağımsızdır, tarayıcıda ve Node'da çalışır.
// Sıra, dil seçicideki sıradır: önce Latin harfli adlar, sonra öbür yazılar.
export const YEDEK_DIL = 'en';
export const DILLER = [
  { kod: 'id', ad: 'Bahasa Indonesia' }, { kod: 'de', ad: 'Deutsch' }, { kod: 'en', ad: 'English' },
  { kod: 'es', ad: 'Español' }, { kod: 'fr', ad: 'Français' }, { kod: 'it', ad: 'Italiano' },
  { kod: 'nl', ad: 'Nederlands' }, { kod: 'pl', ad: 'Polski' }, { kod: 'pt', ad: 'Português' },
  { kod: 'sv', ad: 'Svenska' }, { kod: 'vi', ad: 'Tiếng Việt' }, { kod: 'tr', ad: 'Türkçe' },
  { kod: 'el', ad: 'Ελληνικά' }, { kod: 'ru', ad: 'Русский' }, { kod: 'uk', ad: 'Українська' },
  // Arapça sağdan sola yazılır. Sayılar zar yüzleriyle aynı rakamlarla (0-9) gösterilir.
  { kod: 'ar', ad: 'العربية', yon: 'rtl', sayi: 'ar-u-nu-latn' },
  { kod: 'hi', ad: 'हिन्दी' }, { kod: 'th', ad: 'ไทย' }, { kod: 'ko', ad: '한국어' },
  // Japonca ve Çincede cümleler arasına boşluk konmaz.
  { kod: 'ja', ad: '日本語', bosluksuz: true }, { kod: 'zh-Hans', ad: '简体中文', bosluksuz: true },
];
export const dilBilgisi = (kod) => DILLER.find((d) => d.kod === kod) ?? null;
export const yon = (kod) => dilBilgisi(kod)?.yon ?? 'ltr';

const ESKI_KOD = { in: 'id' };
const GELENEKSEL = ['hant', 'tw', 'hk', 'mo'];

/** "de-AT", "zh_CN", "PT-br" gibi bir etiketi desteklenen dile çevirir. Eşleşme yoksa null. */
export function dilBul(etiket) {
  if (typeof etiket !== 'string' || !etiket.trim()) return null;
  const parca = etiket.trim().toLowerCase().replaceAll('_', '-').split('-');
  const tam = DILLER.find((d) => d.kod.toLowerCase() === parca.join('-'));
  if (tam) return tam.kod;
  const ana = ESKI_KOD[parca[0]] ?? parca[0];
  // Geleneksel Çince okuru basitleştirilmiş yazıya zorlanmaz, sıradaki tercihine bakılır.
  if (ana === 'zh') return parca.some((p) => GELENEKSEL.includes(p)) ? null : 'zh-Hans';
  return DILLER.find((d) => d.kod === ana)?.kod ?? null;
}

/** Öncelik: adresteki ?dil= zorlaması, cihazdaki seçim, tarayıcının dil sırası, İngilizce. */
export function dilSec({ zorla, kayitli, tercihler = [] } = {}) {
  return dilBul(zorla) ?? dilBul(kayitli) ?? [...tercihler].map(dilBul).find(Boolean) ?? YEDEK_DIL;
}
