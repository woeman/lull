// Observatory at Night: turns on LULL's evening look (observatory.css) before the page paints.
// On by default. ?skin=classic or ?skin=observatory chooses, and the choice is kept in lull.skin.
// On Today it also fills in the centrepiece: LULL's own globe and anatomy figure in gold rings.
(() => {
  const root = document.documentElement;
  let skin = new URLSearchParams(location.search).get('skin');
  try { if (skin === 'classic' || skin === 'observatory') localStorage.setItem('lull.skin', skin); else skin = localStorage.getItem('lull.skin'); } catch {}
  if (skin === 'classic') return;
  root.classList.add('obs');
  if (root.dataset.view !== 'illustrated' && (root.dataset.view === 'plain' || !root.dataset.theme)) document.querySelector('meta[name=theme-color]:not([media])')?.setAttribute('content', '#0b1324');
  for (const m of document.querySelectorAll('meta[name=theme-color][media]')) m.setAttribute('content', '#0b1324');

  const centre = () => {
    const box = document.querySelector('.obs-centre');
    if (!box) return;
    const h = new Date().getHours();
    const kick = box.querySelector('.obs-kicker');
    if (kick) kick.textContent = (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening') + ' check-in';
    const link = box.querySelector('.obs-orrery a'), open = box.querySelector('.obs-open'), coords = box.querySelector('.obs-coords');
    const views = {
      globe: { href: 'index.html#geography', open: 'Open the globe →', label: 'Open the globe in Geography', coords: 'EARTH · 12,742 KM ACROSS' },
      figure: { href: 'index.html#anatomy', open: 'Open the anatomy figure →', label: 'Open the anatomy figure', coords: '206 BONES · 535 MUSCLES' }
    };
    const show = which => {
      const v = views[which] ? which : 'globe';
      box.dataset.show = v;
      link.href = open.href = views[v].href; link.setAttribute('aria-label', views[v].label); open.textContent = views[v].open; coords.textContent = views[v].coords;
      for (const b of box.querySelectorAll('.obs-switch button')) b.setAttribute('aria-pressed', String(b.dataset.show === v));
      try { localStorage.setItem('lull.centre', v); } catch {}
    };
    for (const b of box.querySelectorAll('.obs-switch button')) b.onclick = () => show(b.dataset.show);
    let saved = 'globe'; try { saved = localStorage.getItem('lull.centre') || 'globe'; } catch {}
    show(saved);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', centre); else centre();
})();
