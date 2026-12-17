/* First-party visit tracking for every ashleysestates.com page (feeds admin.ashleysestates.com).
 * Same events as gongrealty.com: a pageview on load, one "leave" (with time on page) when the tab is hidden,
 * and on the homepage a section_view the first time each section scrolls into view.
 * Runs only while the visitor allows analytics in the cookie banner (zs-consent), like the banner promises.
 * Loaded by assets/chrome.js on tool pages and directly on the homepage. No third parties. */
(function () {
  if (window.__aeTrack) return; window.__aeTrack = true;
  if (navigator.webdriver) return;

  function consent() {
    try {
      var m = document.cookie.match(/(?:^|; )zs-consent=([^;]*)/);
      if (m) return !!JSON.parse(decodeURIComponent(m[1])).c.analytics;
    } catch (e) {}
    return navigator.globalPrivacyControl !== true; // no choice yet: the banner's default
  }

  var started = false;
  function start() {
    if (started || !consent()) return; started = true;
    var vid;
    try {
      vid = localStorage.getItem('ae_vid');
      if (!vid) { vid = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); localStorage.setItem('ae_vid', vid); }
    } catch (e) { vid = 'nostore-' + Math.random().toString(16).slice(2); }

    var forced = document.body && document.body.getAttribute('data-track-page'); // the 404 page reports as /404
    var page = forced || location.pathname;
    var t0 = Date.now(), left = false;
    function track(event, section) {
      if (!consent()) return;
      try {
        var body = JSON.stringify({ vid: vid, event: event, section: section || null, t: Date.now() - t0, path: page.slice(0, 120), ref: document.referrer || null });
        if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
        fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
      } catch (e) {}
    }

    track('pageview', forced ? location.pathname.slice(0, 60) : 'load');

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && !left) { left = true; track('leave'); }
      else if (document.visibilityState === 'visible') { left = false; }
    });

    // homepage: which sections people actually reach
    if ((location.pathname === '/' || location.pathname === '/index.html') && 'IntersectionObserver' in window) {
      var seen = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target, name = el.tagName === 'FOOTER' ? 'footer' : (el.id || (el.classList.contains('work') ? 'work' : ''));
          if (name && !seen[name]) { seen[name] = true; track('section_view', name); io.unobserve(el); }
        });
      }, { rootMargin: '-35% 0px -35% 0px' }); // counts once a section reaches the middle of the screen, however tall it is
      document.querySelectorAll('section[id], section.work, footer').forEach(function (el) { io.observe(el); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  document.addEventListener('consentchange', start); // they just accepted analytics in the banner
})();
