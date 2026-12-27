/* side menu for phones */
(() => {
  const btn = document.querySelector('.burger'), menu = document.getElementById('menu');
  const set = open => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (e.target.closest('#menu a') || !e.target.closest('.bar')) set(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); }
  });
  matchMedia('(min-width: 721px)').addEventListener('change', () => set(false));
})();
