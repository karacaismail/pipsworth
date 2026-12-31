// Odak göstergesi yalnız Tab ile gezilirken görünür. Dokunma ve fare bunu kapatır.
const kok = document.documentElement;
addEventListener('keydown', (o) => { if (o.key === 'Tab') kok.dataset.klavye = ''; }, true);
for (const tur of ['pointerdown', 'touchstart']) addEventListener(tur, () => { delete kok.dataset.klavye; }, { capture: true, passive: true });
