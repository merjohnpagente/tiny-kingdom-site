document.documentElement.classList.add('js');

/* ---------- The Five Banners: chapter atlas ---------- */
(() => {
  const root = document.documentElement;

  const tabs = Array.from(document.querySelectorAll('.chapter-tab'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'));

  if (tabs.length) {
    const rail = tabs[0].parentElement;
    const reveal = i => {
      if (rail.scrollWidth <= rail.clientWidth + 1) return;
      const box = rail.getBoundingClientRect(), tab = tabs[i].getBoundingClientRect();
      const left = rail.scrollLeft + (tab.left - box.left) - (box.width - tab.width) / 2;
      rail.scrollTo({ left: Math.max(0, left), behavior: calm ? 'auto' : 'smooth' });
    };
    const activate = (next, moveFocus) => {
      if (next === current) return;
      tabs.forEach((tab, i) => {
        const on = i === next;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      current = next;
      if (moveFocus) tabs[next].focus();
      reveal(next);
    };

    tabs.forEach((tab, i) => {
      const on = i === current;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;

      tab.addEventListener('click', () => activate(i, false));
      tab.addEventListener('keydown', event => {
        let next = null;
        if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(next, true);
      });
    });
  }

  /* map zoom dialog */
  const zoom = document.getElementById('map-zoom');
  if (zoom && typeof zoom.showModal === 'function') {
    const zoomImg = zoom.querySelector('.zoom-body img');
    const zoomTitle = zoom.querySelector('#zoom-title');
    const zoomNote = zoom.querySelector('.zoom-note');
    const closeZoom = () => { if (zoom.open) zoom.close(); };

    document.addEventListener('click', event => {
      const opener = event.target.closest && event.target.closest('[data-zoom]');
      if (opener) {
        const panel = opener.closest('.chapter');
        const map = panel && panel.querySelector('.map-frame img');
        if (!map) return;
        zoomImg.src = map.currentSrc || map.src;
        zoomImg.alt = map.alt;
        zoomTitle.textContent = panel.dataset.region || '';
        zoomNote.textContent = panel.dataset.chapter || '';
        zoom.style.setProperty('--water', panel.dataset.water || '#23303f');
        zoom.showModal();
        root.classList.add('zoom-open');
        return;
      }
      if (event.target === zoom || (event.target.closest && event.target.closest('[data-zoom-close]'))) closeZoom();
    });
    zoom.addEventListener('close', () => root.classList.remove('zoom-open'));
  } else {
    root.classList.add('no-zoom');
  }

  /* warm the other chapter maps once the page has settled */
  const warm = () => {
    const conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;
    panels.forEach(panel => {
      const map = panel.querySelector('.map-frame img');
      const src = map && map.getAttribute('src');
      if (src) new Image().src = src;
    });
  };
  addEventListener('load', () => setTimeout(warm, 700), { once: true });
})();
