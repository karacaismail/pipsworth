// Yayın ayarları. Tek yerden değişir. Değiştirince şunu çalıştırın: node paket/seo.mjs
// Adresi komutla da verebilirsiniz: node paket/seo.mjs https://ornek.com/oyun/
export const TABAN_ADRES = 'https://karacaismail.github.io/pipsworth/';
// Paylaşım görseli. Siteye göre göreli yol. {dil} yerine dil kodu gelir. O dilde dosya yoksa İngilizcesi kullanılır.
// Hiç dosya yoksa görsel etiketi üretilmez. Görsel yayına birlikte yüklenmelidir.
export const KAPAK_YOLU = 'magaza/gorsel/kapak-{dil}.png';
export const KAPAK_BOYUT = [1024, 500];
export const GELISTIRICI = 'İsmail Karaca';
export const ILETISIM = 'karacahanismail@gmail.com';
// Web sitesi ve tarayıcı eklentisi: true ise 20 rakibin hepsi açıktır. false ise oyun ücretsiz rakiplerde biter
// ve "tam oyun mobil uygulamada" der. Webde satın alma düğmesi hiçbir zaman görünmez. Mobil uygulama bu ayara bakmaz.
export const WEB_TAM = true;
