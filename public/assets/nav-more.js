// Top bar "More" menu: every label stays on one line; links that don't fit
// move (in order) into a small dropdown at the end of the bar.
(() => {
  const init = () => {
    const nav = document.querySelector('.nav');
    const ul = nav && nav.querySelector('ul');
    if (!ul || ul.querySelector('.nav__more')) return;
    const inner = nav.querySelector('.nav__in');
    const logo = nav.querySelector('.nav__logo');
    const call = ul.querySelector('.nav__call');
    const links = [...ul.children].filter((li) => li !== call);

    const more = document.createElement('li');
    more.className = 'nav__more';
    more.innerHTML = '<button type="button" class="nav__more-btn" aria-expanded="false" aria-haspopup="true">More<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m2 3.5 3 3 3-3"/></svg></button><ul class="nav__more-panel" role="menu"></ul>';
    ul.insertBefore(more, call);
    const btn = more.querySelector('button');
    const panel = more.querySelector('.nav__more-panel');

    const close = () => { more.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !more.classList.contains('open');
      more.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => { if (!more.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); btn.blur(); } });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });

    const fit = () => {
      close();
      links.forEach((li) => ul.insertBefore(li, more));
      more.hidden = true;
      if (getComputedStyle(ul).display === 'none') return; // phone/tablet: burger menu
      const cs = getComputedStyle(inner);
      const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - logo.offsetWidth - 32;
      if (ul.scrollWidth <= avail) return;
      more.hidden = false;
      for (let i = links.length - 1; i > 0 && ul.scrollWidth > avail; i--) panel.prepend(links[i]);
      more.classList.toggle('has-current', !!panel.querySelector('[aria-current="page"]'));
    };

    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 80); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
    fit();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.navMoreInit = init;
})();
