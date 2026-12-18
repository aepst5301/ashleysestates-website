// Desktop top bar (wider than 1260px): logo, phone, Contact button and a "Menu"
// button that opens a full-screen menu with the pages in three groups.
// Phones and tablets keep the existing burger + phone menu untouched.
(() => {
  const DESKTOP = '(min-width:1261px)';
  const GROUPS = [
    ['Buy', ['Purchasing Timeline', 'Buying Requirements', 'Preferred Partners']],
    ['Plan', ['Monthly Payment Calculator', 'Closing Cost Calculator', 'Home Valuation']],
    ['Ashley', ['Meet Ashley', 'Client Testimonials', 'Closed Transactions', 'In the News']],
  ];
  const CSS = `
@media ${DESKTOP} {
  .nav .nav__in > ul, .nav .nav__burger { display:none !important; }
  .dnav { display:flex; align-items:center; gap:22px; }
  .dnav__tel { font:500 14px/20px var(--sans); color:inherit; white-space:nowrap; transition:opacity .2s; }
  .dnav__tel:hover { opacity:.6; }
  .dnav__contact { display:inline-flex; align-items:center; height:42px; padding:0 22px; background:#6b1322; color:#fff; border:1px solid #6b1322; font:600 13px/1 var(--sans); letter-spacing:.08em; text-transform:uppercase; white-space:nowrap; transition:background .25s, border-color .25s; }
  .dnav__contact:hover { background:#4a0d18; border-color:#4a0d18; }
  .dnav__menu { display:inline-flex; align-items:center; gap:10px; height:42px; padding:0 4px; border:0; background:none; color:inherit; font:500 14px/1 var(--sans); cursor:pointer; transition:opacity .2s; }
  .dnav__menu:hover { opacity:.6; }
}
@media not all and ${DESKTOP} { .dnav, .dmenu { display:none !important; } }
.dmenu { position:fixed; inset:0; z-index:70; background:#fff; --ox:#5e1621; color:var(--ox); overflow-y:auto; overscroll-behavior:contain; opacity:0; visibility:hidden; transition:opacity .3s ease, visibility 0s .3s; }
.dmenu.open { opacity:1; visibility:visible; transition:opacity .3s ease; }
.dmenu::after { content:""; position:fixed; right:-40px; bottom:40px; width:520px; height:240px; background:url(/assets/ashleys-estates-logo.png) no-repeat center/contain; opacity:.05; pointer-events:none; }
.dmenu__top { display:flex; align-items:center; justify-content:space-between; height:90px; padding:0 var(--gutter, 62px); }
.dmenu__top img { width:200px; height:auto; }
.dmenu__close { display:inline-flex; align-items:center; gap:10px; height:42px; border:0; background:none; color:var(--ox); font:500 14px/1 var(--sans); cursor:pointer; transition:opacity .2s; }
.dmenu__close:hover { opacity:.6; }
.dmenu__body { position:relative; z-index:1; display:grid; grid-template-columns:repeat(4, max-content); justify-content:space-between; gap:40px; max-width:1400px; margin:0 auto; padding:9vh var(--gutter, 62px) 60px; }
.dmenu__lbl { margin:0 0 22px; font:500 13px/1 var(--sans); letter-spacing:.16em; text-transform:uppercase; color:var(--ox); }
.dmenu__col a.dmenu__link { display:table; padding:7px 0; font:400 clamp(22px, 1.75vw, 32px)/1.25 var(--serif); white-space:nowrap; color:var(--ox); text-decoration:none; background:linear-gradient(currentColor,currentColor) no-repeat left bottom 4px / 0 1px; transition:background-size .35s ease; }
.dmenu__col a.dmenu__link:hover, .dmenu__col a.dmenu__link[aria-current="page"] { background-size:100% 1px; }
.dmenu__info { border-left:1px solid rgba(94,22,33,.15); padding-left:40px; }
.dmenu__info a { display:table; white-space:nowrap; margin-bottom:8px; font:300 16px/1.4 var(--sans); color:var(--ox); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:4px; }
.dmenu__info .dmenu__lbl + * { margin-top:0; }
.dmenu__info .dmenu__lbl:not(:first-child) { margin-top:34px; }
.dmenu__social { width:50px; height:50px; border-radius:50%; display:grid !important; place-items:center; background:#d9c3b4; color:#fff !important; text-decoration:none !important; transition:background .2s; }
.dmenu__social:hover { background:var(--ox); }
@media (prefers-reduced-motion: reduce) { .dmenu, .dmenu.open { transition:none; } }
@media all {
  .foot .foot__info > :not(.dfoot) { display:none !important; }
  .foot .foot__info { display:block; }
  .dfoot { display:grid; grid-template-columns:1.4fr repeat(3, max-content); justify-content:space-between; align-items:start; gap:48px; }
  .foot .dfoot__name { margin:0 0 16px; font:400 26px/1.1 var(--serif); color:#000; }
  .dfoot__me > a, .dfoot__me > p:not(.dfoot__name) { display:table; margin:0 0 6px; font-size:14px; color:inherit; }
  .foot .dfoot__name { margin-bottom:6px; }
  .foot .dfoot__me .dfoot__title { margin:0 0 16px; font:500 11px/1.6 var(--sans); letter-spacing:.12em; text-transform:uppercase; color:#6b1322; }
  .foot .dfoot__me .dfoot__legal { display:flex; gap:10px; margin:20px 0 0; font-size:13px; white-space:nowrap; }
  .dfoot__legal a, .dfoot__title a { text-decoration:underline; text-underline-offset:3px; color:inherit; }
  .dfoot__me .dfoot__addr { margin-top:14px; color:#555; line-height:1.6; }
  .dfoot__me .socials { justify-content:flex-start !important; margin-top:22px; }
  .dfoot__col { margin:0; padding:0; }
  .foot .dfoot__lbl { margin:6px 0 18px; font:500 12px/1 var(--sans); letter-spacing:.16em; text-transform:uppercase; color:#6b1322; }
  .dfoot__col a { display:table; margin:0 0 12px; font-size:15px; color:inherit; white-space:nowrap; background:linear-gradient(currentColor,currentColor) no-repeat left bottom / 0 1px; padding-bottom:2px; transition:background-size .3s ease; }
  .dfoot__col a:hover { background-size:100% 1px; }
}
  .dfoot__short { display:none; }
@media (max-width:1100px) {
  .dfoot { grid-template-columns:repeat(3, max-content); gap:36px 48px; justify-content:start; }
  .dfoot__me { grid-column:1 / -1; }
}
@media (max-width:640px) {
  .dfoot { grid-template-columns:repeat(2, minmax(0,1fr)); gap:34px 20px; }
  .foot .dfoot__name { font-size:24px; }
  .dfoot__col a { display:block; max-width:100%; overflow:hidden; text-overflow:ellipsis; font-size:14px; margin-bottom:10px; background:none; }
  .foot .dfoot__lbl { margin:0 0 14px; }
  .dfoot__full { display:none; } .dfoot__short { display:inline; }
}
html.dmenu-lock { overflow:hidden; }`;

  const burger = '<svg width="24" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M0 1h24M0 7h24M0 13h24"/></svg>';
  const xIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  const ig = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/></svg>';

  const init = () => {
    const nav = document.querySelector('.nav');
    const ul = nav && nav.querySelector('.nav__in > ul');
    if (!ul || document.querySelector('.dnav')) return;
    const inner = nav.querySelector('.nav__in');

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    // Reuse the page's own links (right href for this page + aria-current)
    const byText = {};
    ul.querySelectorAll('a').forEach((a) => { byText[a.textContent.trim()] = a; });
    const tel = ul.querySelector('.nav__call a[href^="tel:"]');
    const contactHref = (ul.querySelector('.nav__connect') || {}).getAttribute?.('href') || '/#connect';
    const logo = nav.querySelector('.nav__logo');
    const logoImg = logo && logo.querySelector('img');

    const bar = document.createElement('div');
    bar.className = 'dnav';
    bar.innerHTML = `${tel ? `<a class="dnav__tel" href="${tel.getAttribute('href')}">${tel.textContent.trim()}</a>` : ''}<a class="dnav__contact" href="${contactHref}">Contact</a><button type="button" class="dnav__menu" aria-expanded="false" aria-controls="dmenu">${burger}Menu</button>`;
    inner.appendChild(bar);

    const link = (t) => {
      const a = byText[t];
      if (!a) return '';
      return `<a class="dmenu__link" href="${a.getAttribute('href')}"${a.getAttribute('aria-current') ? ' aria-current="page"' : ''}>${t}</a>`;
    };
    const menu = document.createElement('div');
    menu.className = 'dmenu';
    menu.id = 'dmenu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', 'Menu');
    menu.setAttribute('aria-hidden', 'true');
    menu.innerHTML = `
<div class="dmenu__top">
  <a href="${logo ? logo.getAttribute('href') : '/'}" aria-label="Home">${logoImg ? `<img src="${logoImg.getAttribute('src')}" alt="Casa Blanca">` : ''}</a>
  <button type="button" class="dmenu__close">${xIcon}Close</button>
</div>
<div class="dmenu__body">
  ${GROUPS.map(([lbl, items]) => `<nav class="dmenu__col" aria-label="${lbl}"><p class="dmenu__lbl">${lbl}</p>${items.map(link).join('')}</nav>`).join('')}
  <div class="dmenu__info">
    <p class="dmenu__lbl">Contact</p>
    ${tel ? `<a href="${tel.getAttribute('href')}">${tel.textContent.trim()}</a>` : ''}
    <a href="mailto:a.epstein@casa-blanca.com">a.epstein@casa-blanca.com</a>
    <a href="${contactHref}">Send a message</a>
    <p class="dmenu__lbl">Follow Me</p>
    <a class="dmenu__social" href="https://www.instagram.com/ashleysestates/" target="_blank" rel="noopener" aria-label="Instagram @ashleysestates (opens in a new tab)">${ig}</a>
  </div>
</div>`;
    document.body.appendChild(menu);

    // Footer: same Buy / Plan / Ashley groups on every screen size (short labels on phones)
    const info = document.querySelector('.foot .foot__info');
    if (info && !info.querySelector('.dfoot')) {
      const fl = {};
      info.querySelectorAll('.foot__nav a').forEach((a) => { fl[a.textContent.trim()] = a.getAttribute('href'); });
      const SHORT = { 'Monthly Payment Calculator': 'Payment Calculator', 'Closing Cost Calculator': 'Closing Costs' };
      const flink = (t) => (fl[t] ? `<a href="${fl[t]}">${SHORT[t] ? `<span class="dfoot__full">${t}</span><span class="dfoot__short">${SHORT[t]}</span>` : t}</a>` : '');
      const addr = info.querySelector('.foot__col p');
      const df = document.createElement('div');
      df.className = 'dfoot';
      df.innerHTML = `<div class="dfoot__me"><p class="dfoot__name">Ashley Epstein</p><p class="dfoot__title">Licensed Real Estate Salesperson<br><a href="https://www.casa-blanca.com/" target="_blank" rel="noopener">Casa Blanca Real Estate</a></p>${tel ? `<a href="${tel.getAttribute('href')}">${tel.textContent.trim()}</a>` : ''}<a href="mailto:a.epstein@casa-blanca.com">a.epstein@casa-blanca.com</a>${addr ? `<p class="dfoot__addr">${addr.innerHTML}</p>` : ''}</div>`
        + GROUPS.map(([lbl, items]) => `<nav class="dfoot__col" aria-label="${lbl} (footer)"><p class="dfoot__lbl">${lbl}</p>${items.map(flink).join('')}</nav>`).join('');
      const soc = info.querySelector('.socials');
      if (soc) df.firstElementChild.appendChild(soc.cloneNode(true));
      df.firstElementChild.insertAdjacentHTML('beforeend', '<p class="dfoot__legal"><a href="https://dos.ny.gov/fair-housing-notice" target="_blank" rel="noopener">Fair Housing Notice</a><span aria-hidden="true">·</span><a href="/privacy">Privacy Policy</a></p>');
      info.appendChild(df);
    }

    const openBtn = bar.querySelector('.dnav__menu');
    const closeBtn = menu.querySelector('.dmenu__close');
    const setOpen = (open) => {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      document.documentElement.classList.toggle('dmenu-lock', open);
      (open ? closeBtn : openBtn).focus({ preventScroll: true });
    };
    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false); });
    matchMedia(DESKTOP).addEventListener('change', (e) => { if (!e.matches && menu.classList.contains('open')) setOpen(false); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.navMoreInit = init;
})();
