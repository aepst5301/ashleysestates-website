// Shared header, footer and privacy banner for Ashley's tool pages.
// A page sets <body data-page="closing|payment|coop"> and loads this script with `defer`.
(() => {
  const BASE = ''; // site root
  const PHONE = '(516) 578-5996', TEL = 'tel:+15165785996', EMAIL = 'a.epstein@casa-blanca.com';
  // Same links, same order, in the top bar, phone menu and footer (homepage index.html mirrors this)
  const LINKS = [
    ['', '/#about', 'Meet Ashley'],
    ['', '/#testimonials', 'Client Testimonials'],
    ['', '/#deals', 'Closed Transactions'],
    ['', '/#valuation', 'Home Valuation'],
    ['timeline', `${BASE}/timeline`, 'Purchasing Timeline'],
    ['requirements', `${BASE}/requirements`, 'Buying Requirements'],
    ['payment', `${BASE}/monthly-payment`, 'Monthly Payment Calculator'],
    ['closing', `${BASE}/closing-costs`, 'Closing Cost Calculator'],
    ['partners', `${BASE}/partners`, 'Preferred Partners'],
    ['', '/#media', 'In the News'],
  ];
  const NAV = [['', '/', 'Home'], ...LINKS];
  const page = document.body.dataset.page || '';
  { const sc = document.createElement('script'); sc.src = `${BASE}/assets/nav-more.js`; sc.defer = true; document.head.appendChild(sc); }
  { const tr = document.createElement('script'); tr.src = `${BASE}/assets/track.js`; tr.defer = true; document.head.appendChild(tr); } // visit stats for admin.ashleysestates.com
  const cur = (k) => (k && k === page ? ' aria-current="page"' : '');
  const items = NAV.map(([k, h, t]) => `<li><a href="${h}"${cur(k)}>${t}</a></li>`).join('') + `<li class="nav__call"><a href="${TEL}">${PHONE}</a><a class="nav__connect" href="/#connect">Contact</a></li>`;

  document.body.insertAdjacentHTML('afterbegin', `
<nav class="nav" aria-label="Main">
  <div class="nav__in">
    <a class="nav__logo" href="/" aria-label="Ashley Epstein, Casa Blanca, home"><img src="${BASE}/assets/casa-blanca.png" alt="Casa Blanca" width="1280" height="135"></a>
    <ul>${items}</ul>
    <button class="nav__burger" id="burger" aria-label="Open menu"><svg width="28" height="18" viewBox="0 0 28 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 1h28M0 9h28M0 17h28"/></svg></button>
  </div>
</nav>
<div class="menu" id="menu" aria-hidden="true">
  <button class="menu__close" id="menuClose" aria-label="Close menu"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
  <nav class="menu__links" aria-label="Menu">
    ${LINKS.map(([k, h, t]) => `<a href="${h}"${cur(k)}>${t}</a>`).join('')}<a href="/#connect">Contact</a>
  </nav>
  <div class="menu__info">
    <p class="menu__lbl">Contact</p>
    <a class="menu__small" href="${TEL}">${PHONE}</a>
    <a class="menu__small" href="mailto:${EMAIL}">${EMAIL}</a>
    <p class="menu__lbl">Follow Me</p>
    <a class="menu__social" href="https://www.instagram.com/ashleysestates/" target="_blank" rel="noopener" aria-label="Instagram @ashleysestates (opens in a new tab)"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/></svg></a>
  </div>
</div>`);

  const ig = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#000"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.2 2.2 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.1 3.6 2.2 5.7 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.1 5.7-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.1-3.6-2.2-5.7-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.6.1 3.9 1.4 4 4 .1 1 .1 1.4.1 4.1s0 3-.1 4c-.1 2.6-1.4 3.9-4 4-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.6-.1-3.9-1.4-4-4-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-2.6 1.4-3.9 4-4 1-.1 1.3-.1 4-.1z"/></svg>';
  const fb = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#000"><path d="M14 8V6c0-.9.6-1 1-1h3V1h-4c-4 0-5 3-5 5v2H6v4h3v11h5V12h3.6l.4-4h-4z"/></svg>';
  const se = '<svg width="15" height="17" viewBox="0 0 22 25" fill="#000"><path fill-rule="evenodd" d="M11.0654 0.273438C16.8426 0.273438 21.5283 4.94032 21.5312 10.6982V10.708C21.5299 13.6134 20.3334 16.2393 18.4072 18.1299L11.8701 24.6445C11.7997 24.6918 11.7239 24.7206 11.6494 24.7314H11.5C11.2604 24.6948 11.0573 24.4846 11.0654 24.1699V21.1309C5.2855 21.1308 0.598633 16.4633 0.598633 10.7012C0.59873 4.93914 5.28556 0.270588 11.0654 0.270508V0.273438ZM5.66992 6.52344L6.19727 7.04492V15.9473H10.3965V12.8066H11.708V15.9473H15.9082V7.04492L16.4307 6.52344H16.4336V5.47461H5.66992V6.52344ZM9.08203 14.377H7.76758V12.8057H9.08203V14.377ZM14.3301 14.377H13.0186V12.8057H14.3301V14.377ZM9.08203 11.7578H7.76758V10.1865H9.08203V11.7578ZM11.7061 11.7578H10.3955V10.1865H11.7061V11.7578ZM14.3311 11.7578H13.0205V10.1865H14.3311V11.7578ZM9.08203 9.14062H7.76855V7.56934H9.08203V9.14062ZM11.7061 9.14062H10.3955V7.56934H11.7061V9.14062ZM14.3301 9.14062H13.0186V7.56934H14.3301V9.14062Z"/></svg>';
  const li = '<svg width="16" height="16" viewBox="0 0 24 24" fill="#000"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg>';

  document.body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <div class="foot__info">
    <div class="foot__col"><h5>ASHLEY EPSTEIN</h5><a href="${TEL}">${PHONE}</a><a href="mailto:${EMAIL}">${EMAIL}</a><a class="foot__connect" href="/#connect">Contact</a></div>
    <div class="foot__col"><h5>ADDRESS</h5><p>10 Hubert St<br>New York, NY 10013</p></div>
    <div>
      <ul class="foot__nav"><li><a href="/">Home</a></li>${LINKS.map(([, h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
      <ul class="socials">
        <li><a href="https://www.instagram.com/ashleysestates/" target="_blank" rel="noopener" aria-label="Ashley's Estates on Instagram">${ig}</a></li>
        <li><a href="https://www.linkedin.com/in/ashley-epstein-a5367a181" target="_blank" rel="noopener" aria-label="Ashley Epstein on LinkedIn">${li}</a></li>
        <li><a href="https://streeteasy.com/profile/953174-ashley-epstein" target="_blank" rel="noopener" aria-label="Ashley Epstein on StreetEasy" title="StreetEasy">${se}</a></li>
      </ul>
    </div>
  </div>
  <div class="foot__copy">Copyright © ${new Date().getFullYear()} | <button type="button" class="privacy-link" id="privacyLink">Your Privacy Choices</button></div>
</footer>
<div class="cookie" id="cookie" role="dialog" aria-labelledby="cookieTitle">
  <div><h4 id="cookieTitle">We value your privacy</h4><p>We use cookies and similar technologies to run this site, remember your preferences, and understand how the site is used. You can accept all, or reject everything that isn't required to make the site work.</p></div>
  <div class="cookie__actions"><button type="button" id="cReject">Reject non-essential</button><button type="button" id="cCustom">Customize</button><button type="button" id="cAccept" class="primary">Accept all</button></div>
</div>
<div class="pmodal" id="pmodal" aria-hidden="true">
  <div class="pmodal__dialog" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
    <button type="button" class="pmodal__close" id="pmClose" aria-label="Close"><svg width="14" height="14" viewBox="0 0 14 14" stroke="#000" stroke-width="1.5"><path d="M1 1l12 12M13 1 1 13"/></svg></button>
    <h4 id="pmTitle">Your Privacy Choices</h4>
    <p class="pmodal__intro">Choose which categories of cookies and tracking you allow on this site. Strictly necessary items are always on.</p>
    <div class="pcat"><div class="pcat__head"><div class="pcat__title">Strictly necessary</div><span class="always">Always Active</span></div><p>Required for the site to work (security, your consent choice itself). Always on.</p></div>
    <div class="pcat"><div class="pcat__head"><div class="pcat__title">Functional</div><button type="button" class="switch" role="switch" aria-checked="true" aria-label="Functional" data-cat="functional"></button></div><p>Remember preferences such as language or settings to improve your experience.</p></div>
    <div class="pcat"><div class="pcat__head"><div class="pcat__title">Analytics</div><button type="button" class="switch" role="switch" aria-checked="true" aria-label="Analytics" data-cat="analytics"></button></div><p>Helps us understand how visitors use the site. If you reject this, we stop storing or reading any information on your device for analytics.</p></div>
    <div class="pcat"><div class="pcat__head"><div class="pcat__title">Advertising</div><button type="button" class="switch" role="switch" aria-checked="true" aria-label="Advertising" data-cat="advertising"></button></div><p>Personalized advertising and measurement by third-party ad partners.</p></div>
    <div class="pmodal__actions"><button type="button" id="pmCancel">Cancel</button><button type="button" id="pmSave" class="primary">Save My Preferences</button></div>
  </div>
</div>`);

  // Mobile menu
  const menu = document.getElementById('menu');
  const setMenu = (open) => { menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', !open); };
  document.getElementById('burger').onclick = () => setMenu(true);
  document.getElementById('menuClose').onclick = () => setMenu(false);

  // Fade-in on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Consent: same cookie (zs-consent) and rules as the homepage, so one choice covers the whole site
  const gpc = navigator.globalPrivacyControl === true;
  const banner = document.getElementById('cookie'), modal = document.getElementById('pmodal');
  const switches = [...modal.querySelectorAll('.switch')];
  const read = () => { try { const m = document.cookie.match(/(?:^|; )zs-consent=([^;]*)/); return m ? JSON.parse(decodeURIComponent(m[1])) : null; } catch (e) { return null; } };
  const defaults = () => ({ necessary: true, functional: true, analytics: !gpc, advertising: !gpc });
  let state = read();
  const allowed = (cat) => cat === 'necessary' || !!(state ? state.c[cat] : defaults()[cat]);
  const activate = () => document.querySelectorAll('script[type="text/plain"][data-consent]').forEach(s => {
    if (!allowed(s.dataset.consent)) return;
    const n = document.createElement('script'); [...s.attributes].forEach(a => a.name !== 'type' && n.setAttribute(a.name, a.value));
    n.text = s.text; s.replaceWith(n);
  });
  const write = (c, src) => {
    state = { v: 1, ts: Date.now(), src, gpc, c: { necessary: true, ...c } };
    document.cookie = `zs-consent=${encodeURIComponent(JSON.stringify(state))}; max-age=31536000; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    activate(); document.dispatchEvent(new CustomEvent('consentchange', { detail: state.c }));
  };
  const hideBanner = () => banner.classList.remove('show');
  let lastFocus = null;
  const openModal = () => {
    const c = state ? state.c : defaults();
    switches.forEach(s => s.setAttribute('aria-checked', String(!!c[s.dataset.cat])));
    lastFocus = document.activeElement; modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.getElementById('pmClose').focus();
  };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); if (lastFocus) lastFocus.focus(); };
  switches.forEach(s => s.onclick = () => s.setAttribute('aria-checked', String(s.getAttribute('aria-checked') !== 'true')));
  document.getElementById('cAccept').onclick = () => { write({ functional: true, analytics: true, advertising: true }, 'accept'); hideBanner(); };
  document.getElementById('cReject').onclick = () => { write({ functional: false, analytics: false, advertising: false }, 'reject'); hideBanner(); };
  document.getElementById('cCustom').onclick = openModal;
  document.getElementById('privacyLink').onclick = openModal;
  document.getElementById('pmSave').onclick = () => { const c = {}; switches.forEach(s => c[s.dataset.cat] = s.getAttribute('aria-checked') === 'true'); write(c, 'custom'); closeModal(); hideBanner(); };
  document.getElementById('pmCancel').onclick = closeModal;
  document.getElementById('pmClose').onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (modal.classList.contains('open')) closeModal(); setMenu(false); } });
  if (!state) setTimeout(() => banner.classList.add('show'), 800);
  activate();
  window.zsConsent = { allowed, get: () => state, open: openModal };

  // Money helpers shared by the calculators
  window.zs = {
    money: (n, d = 0) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }),
    num: (s) => { const v = parseFloat(String(s).replace(/[^0-9.\-]/g, '')); return isFinite(v) ? v : 0; },
    pmt: (principal, annualRatePct, years) => { const n = years * 12, r = annualRatePct / 100 / 12; if (principal <= 0) return 0; return r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n)); },
    // live $ formatting on text inputs (keeps caret sane by reformatting on blur and on input when caret is at end)
    moneyInput: (el, onChange) => {
      const fmt = () => { const v = zs.num(el.value); el.value = v ? '$' + Math.round(v).toLocaleString('en-US') : ''; };
      el.addEventListener('input', () => { if (el.selectionStart === el.value.length) fmt(); onChange && onChange(); });
      el.addEventListener('blur', () => { fmt(); onChange && onChange(); });
      fmt();
    },
  };
})();
