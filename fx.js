/* reveal content as it scrolls into view */
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = document.querySelectorAll('main h2, main section > p, .roster li, .raiders .unit, .gather dt, .gather dd, .tips li, .install li, .install .download, .epigraph, .atlas');
  const io = new IntersectionObserver(entries => {
    let n = 0;
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      const delay = n++ * 90;
      target.style.transitionDelay = delay + 'ms';
      target.classList.add('in');
      /* hand the element back to its own hover styles */
      setTimeout(() => { target.classList.remove('reveal', 'in'); target.style.transitionDelay = ''; }, delay + 700);
    });
  }, { threshold: 0.12 });
  items.forEach(el => { el.classList.add('reveal'); io.observe(el); });
})();
