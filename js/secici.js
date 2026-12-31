// Dil seçici. İşletim sisteminin hazır menüsü yerine projenin kendi düğmesi ve listesi.
// Klavye: Enter, Boşluk ve ok tuşları açar. Oklar, Home ve End gezer. Enter seçer. Escape kapatır.
import { DILLER, dilBilgisi } from './diller.js';
import { m, aktifDil } from './ceviri.js';

const simge = (sinif, yol) => `<svg class="${sinif}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${yol}"/></svg>`;
const KURE = simge('dil-simge', 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM3 12h18M12 3c3.2 3.2 3.2 14.8 0 18M12 3c-3.2 3.2-3.2 14.8 0 18');
const OK = simge('dil-ok', 'M6 9.5l6 6 6-6');
const TIK = simge('dil-tik', 'M5 12.5l4.8 5L19.5 7');
let sira = 0;

/** kap içine seçiciyi kurar. sec(kod) seçilen dili yükler, yükleyemezse hata fırlatır. */
export function seciciKur(kap, sec) {
  const id = `dil-liste-${++sira}`;
  kap.classList.add('dil');
  kap.innerHTML = `<button type="button" class="dugme dil-dugme" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}">${KURE}<span class="dil-ad"></span>${OK}</button>
    <ul id="${id}" class="dil-liste" role="listbox">${DILLER.map((d) => `<li role="option" tabindex="-1" data-kod="${d.kod}"><span class="dil-ad" lang="${d.kod}">${d.ad}</span>${TIK}</li>`).join('')}</ul>
    <p class="dil-not" role="status"></p>`;
  const [dugme, liste, not] = kap.children;
  const secenekler = [...liste.children];
  const acik = () => dugme.getAttribute('aria-expanded') === 'true';

  function ac() {
    dugme.setAttribute('aria-expanded', 'true');
    kap.dataset.acik = '';
    (secenekler.find((s) => s.dataset.kod === aktifDil()) ?? secenekler[0]).focus();
  }
  function kapat(odakDonsun) {
    if (!acik()) return;
    dugme.setAttribute('aria-expanded', 'false');
    delete kap.dataset.acik;
    if (odakDonsun) dugme.focus();
  }
  async function secildi(kod) {
    kapat(true);
    not.textContent = '';
    if (kod === aktifDil()) return;
    dugme.setAttribute('aria-busy', 'true');
    try { await sec(kod); } catch { not.textContent = m('dil.hata'); }
    dugme.removeAttribute('aria-busy');
  }

  dugme.addEventListener('click', () => (acik() ? kapat(true) : ac()));
  dugme.addEventListener('keydown', (o) => {
    if (o.key === 'ArrowDown' || o.key === 'ArrowUp') { o.preventDefault(); ac(); }
  });
  liste.addEventListener('click', (o) => { const s = o.target.closest('[role="option"]'); if (s) secildi(s.dataset.kod); });
  liste.addEventListener('keydown', (o) => {
    const i = secenekler.indexOf(document.activeElement);
    const git = (yeni) => { o.preventDefault(); secenekler[Math.max(0, Math.min(secenekler.length - 1, yeni))].focus(); };
    if (o.key === 'ArrowDown') git(i + 1);
    else if (o.key === 'ArrowUp') git(i - 1);
    else if (o.key === 'Home') git(0);
    else if (o.key === 'End') git(secenekler.length - 1);
    else if (o.key === 'Escape') { o.preventDefault(); kapat(true); }
    else if (o.key === 'Enter' || o.key === ' ') { o.preventDefault(); if (i >= 0) secildi(secenekler[i].dataset.kod); }
    else if (o.key.length === 1 && !o.ctrlKey && !o.metaKey && !o.altKey) {
      // Harfe basınca o harfle başlayan sıradaki dile gider.
      const harf = o.key.toLocaleLowerCase();
      const sirali = [...secenekler.slice(i + 1), ...secenekler.slice(0, i + 1)];
      sirali.find((s) => s.textContent.trim().toLocaleLowerCase().startsWith(harf))?.focus();
    }
  });
  // Odak klavyeyle dışarı çıkınca ya da dışarıya basılınca liste kapanır.
  kap.addEventListener('focusout', (o) => { if (o.relatedTarget && !kap.contains(o.relatedTarget)) kapat(false); });
  document.addEventListener('pointerdown', (o) => { if (!kap.contains(o.target)) kapat(false); });

  return {
    /** Dil değişince düğmeyi ve seçili satırı yeniler. */
    guncelle() {
      const d = dilBilgisi(aktifDil());
      dugme.setAttribute('aria-label', m('dil.dugme', { ad: d.ad }));
      dugme.children[1].textContent = d.ad;
      dugme.children[1].lang = d.kod;
      liste.setAttribute('aria-label', m('dil.liste'));
      for (const s of secenekler) s.setAttribute('aria-selected', String(s.dataset.kod === d.kod));
    },
  };
}
