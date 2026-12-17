// /api/admin — everything behind admin.ashleysestates.com (password-protected). Port of admin.gongrealty.com.
//   POST { password }            sign in: sets a 30-day httpOnly cookie
//   POST { action: 'logout' }    sign out
//   GET  [?bots=1][&self=1]      the dashboard data (same shape as admin.gongrealty.com)
//   GET  ?view=seo               the on-page SEO audit
// Settings (Vercel environment variables): ADMIN_PASSWORD, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
const crypto = require('crypto');
const db = require('./_db.js');
const seo = require('./_seo.js');

const COOKIE = 'ae_admin', MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const MAX_EVENTS = 25000;
const PASS = () => (process.env.ADMIN_PASSWORD || '').trim();

// ---------- sign-in ----------
const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();
const safeEqual = (a, b) => crypto.timingSafeEqual(digest(a), digest(b)) && a.length === b.length;
// signing key from the password (changing it signs everyone out) + the Supabase secret (server-only)
const key = () => crypto.createHmac('sha256', `${PASS()}|${process.env.SUPABASE_SERVICE_ROLE_KEY || ''}`).update('ae-admin-key-v1').digest();
const sign = (iat) => crypto.createHmac('sha256', key()).update(`ae-admin-v1.${iat}`).digest('hex');
const token = () => { const iat = Math.floor(Date.now() / 1000); return `v1.${iat}.${sign(iat)}`; };
function signedIn(req) {
  if (!PASS()) return false;
  const m = String(req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`)); if (!m) return false;
  const t = /^v1\.(\d{1,12})\.([0-9a-f]{64})$/.exec(m[1]); if (!t) return false;
  const iat = Number(t[1]), now = Math.floor(Date.now() / 1000);
  if (iat > now + 300 || now - iat > MAX_AGE) return false;
  return safeEqual(t[2], sign(iat));
}
const setCookie = (res, v, maxAge) => res.setHeader('Set-Cookie', `${COOKIE}=${v}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`);
const loginLimit = db.memLimiter(8, 15 * 60e3); // 8 tries per IP per 15 minutes

async function logAccess(req, ok) {
  try { await db.insert('events', [{ ip: db.ipOf(req), ua: db.uaOf(req), vid: 'admin', event: ok ? 'admin_login_ok' : 'admin_login_fail', section: 'admin', t: 0, path: '/admin', ref: null }]); } catch { /* best-effort */ }
}

// ---------- dashboard data ----------
const TARGET_ENGINES = [
  { key: 'openai', name: 'OpenAI · ChatGPT', kind: 'ai', re: /gptbot|oai-searchbot|chatgpt-user/i },
  { key: 'perplexity', name: 'Perplexity', kind: 'ai', re: /perplexitybot|perplexity-user/i },
  { key: 'anthropic', name: 'Anthropic · Claude', kind: 'ai', re: /claudebot|claude-web|anthropic-ai/i },
  { key: 'google_ai', name: 'Google Gemini (Extended)', kind: 'ai', re: /google-extended/i },
  { key: 'commoncrawl', name: 'Common Crawl (AI corpus)', kind: 'ai', re: /ccbot/i },
  { key: 'amazon', name: 'Amazon · Alexa', kind: 'ai', re: /amazonbot/i },
  { key: 'meta', name: 'Meta AI', kind: 'ai', re: /facebookexternalhit|meta-externalagent|facebookbot/i },
  { key: 'google', name: 'Google Search', kind: 'search', re: /googlebot|google-inspectiontool|storebot-google/i },
  { key: 'bing', name: 'Microsoft Bing / Copilot', kind: 'search', re: /bingbot|bingpreview|msnbot/i },
  { key: 'apple', name: 'Apple · Siri & Spotlight', kind: 'search', re: /applebot/i },
  { key: 'duckduckgo', name: 'DuckDuckGo', kind: 'search', re: /duckduckbot|duckduckgo/i },
  { key: 'yandex', name: 'Yandex', kind: 'search', re: /yandex/i },
];
const BOT_UA = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|pinterest|redditbot|slackbot|telegrambot|whatsapp|discordbot|headless|phantomjs|puppeteer|playwright|selenium|python-requests|python-urllib|go-http-client|okhttp|libwww|curl\/|wget\/|java\/|apache-httpclient|scrapy|axios\/|node-fetch|dataprovider|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|yandex|baidu|sogou|censys|masscan|zgrab|expanse|paloalto|gptbot|claudebot|ccbot|amazonbot|applebot|facebookbot|meta-external|scan\b/i;

const geoCache = {};
const isPublicIp = (ip) => !!ip && ip !== 'unknown' && !/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) && !/^(::1|fe80:|fc|fd)/i.test(ip);
async function geoLookup(ips) {
  const need = ips.filter((ip) => isPublicIp(ip) && !(ip in geoCache));
  for (let i = 0; i < need.length; i += 100) {
    try {
      const r = await fetch('http://ip-api.com/batch?fields=status,country,countryCode,regionName,city,lat,lon,hosting,query',
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(need.slice(i, i + 100)), signal: AbortSignal.timeout(8000) });
      const arr = await r.json();
      if (Array.isArray(arr)) arr.forEach((o) => {
        if (!o || !o.query) return;
        geoCache[o.query] = o.status !== 'success' ? null : { country: o.country, cc: o.countryCode, region: o.regionName, city: o.city,
          lat: typeof o.lat === 'number' ? o.lat : null, lon: typeof o.lon === 'number' ? o.lon : null, dc: !!o.hosting };
      });
    } catch { /* leave uncached */ }
  }
  const out = {}; ips.forEach((ip) => { if (geoCache[ip]) out[ip] = geoCache[ip]; }); return out;
}

// one canonical name per page: "/timeline.html" and "/timeline/" -> "/timeline", "/index" -> "/", query dropped
function pageKey(path) {
  let p = String(path || '/').split('?')[0].split('#')[0].toLowerCase();
  p = p.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/+$/, '');
  return p || '/';
}
const deviceOf = (ua) => {
  const u = ua || '';
  if (/iPad|Tablet|PlayBook|Silk|Kindle/i.test(u) || (/Android/i.test(u) && !/Mobile/i.test(u))) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|Windows Phone|BlackBerry|Opera Mini/i.test(u)) return 'mobile';
  return 'desktop';
};

async function data(req) {
  const url = req.url || '';
  const includeBots = url.includes('bots=1'), includeSelf = url.includes('self=1');
  // record the admin's IP on the first load (not on filter toggles) so "Hide my visits" knows Ashley's networks
  if (!includeBots && !includeSelf) await logAccess(req, true);

  const allEvents = await db.selectAll('events', 'ts,ip,ua,vid,event,section,path,t', MAX_EVENTS);
  const leads = await db.selectAll('leads', 'id,ts,ip,ua,vid,type,fields', 5000);
  const lifetime = {};
  try { lifetime.events = await db.count('events', 'vid=neq.admin'); lifetime.pageviews = await db.count('events', 'event=eq.pageview'); } catch { /* not fatal */ }

  const visitorEvents = allEvents.filter((e) => e.vid !== 'admin');
  const adminAccess = allEvents.filter((e) => e.event === 'admin_login_ok' || e.event === 'admin_login_fail').slice(0, 100)
    .map((e) => ({ ts: e.ts, ip: e.ip, ua: e.ua, ok: e.event === 'admin_login_ok' }));
  const ownerIps = new Set(allEvents.filter((e) => e.event === 'admin_login_ok' && e.ip).map((e) => e.ip));

  const ipSet = new Set();
  visitorEvents.forEach((e) => ipSet.add(e.ip || 'unknown'));
  adminAccess.forEach((a) => a.ip && ipSet.add(a.ip));
  leads.forEach((l) => l.ip && ipSet.add(l.ip));
  let geo = {}; try { geo = await geoLookup([...ipSet]); } catch { geo = {}; }

  const uaByIp = {}; visitorEvents.forEach((e) => { if (e.ua) uaByIp[e.ip || 'unknown'] = e.ua; });
  const botIps = new Set();
  ipSet.forEach((ip) => { const ua = uaByIp[ip] || '', g = geo[ip]; if (!ua || BOT_UA.test(ua) || (g && g.dc)) botIps.add(ip); });
  const isBotEvent = (e) => botIps.has(e.ip || 'unknown');
  const isOwnEvent = (e) => ownerIps.has(e.ip);
  const events = visitorEvents.filter((e) => (includeBots || !isBotEvent(e)) && (includeSelf || !isOwnEvent(e)));

  const byIp = {};
  events.forEach((e) => {
    const k = e.ip || 'unknown';
    const g = byIp[k] || (byIp[k] = { ip: k, visits: 0, sections: {}, vids: new Set(), first: e.ts, last: e.ts, ua: e.ua });
    g.visits++;
    if (e.ts > g.last) g.last = e.ts;
    if (e.ts < g.first) g.first = e.ts;
    if (e.vid) g.vids.add(e.vid);
    if (e.event === 'section_view' && e.section) g.sections[e.section] = (g.sections[e.section] || 0) + 1;
    if (e.ua) g.ua = e.ua;
  });
  const visitors = Object.values(byIp).map((g) => ({ ip: g.ip, visits: g.visits, uniqueVisitors: g.vids.size, sections: g.sections, first: g.first, last: g.last, ua: g.ua, bot: botIps.has(g.ip), own: ownerIps.has(g.ip) }))
    .sort((a, b) => b.last.localeCompare(a.last));

  const sectionCounts = {};
  events.filter((e) => e.event === 'section_view').forEach((e) => { if (e.section) sectionCounts[e.section] = (sectionCounts[e.section] || 0) + 1; });
  const pageviewTimes = events.filter((e) => e.event === 'pageview').map((e) => Date.parse(e.ts)).filter((n) => !isNaN(n)).sort((a, b) => a - b);

  // per page: views, distinct browsers, last view, average time on page (longest "leave" timer per browser per page per day)
  const pageAgg = {};
  const pg = (k) => pageAgg[k] || (pageAgg[k] = { views: 0, vids: new Set(), last: null, times: [], dwell: {} });
  events.forEach((e) => {
    const k = pageKey(e.path);
    if (e.event === 'pageview') {
      const a = pg(k); a.views++;
      if (e.vid) a.vids.add(e.vid);
      if (!a.last || e.ts > a.last) a.last = e.ts;
      const n = Date.parse(e.ts); if (!isNaN(n)) a.times.push(n);
    } else if ((e.event === 'leave' || e.event === 'heartbeat') && e.vid && Number(e.t) > 0) {
      const a = pg(k), dk = e.vid + '|' + String(e.ts).slice(0, 10);
      a.dwell[dk] = Math.max(a.dwell[dk] || 0, Number(e.t));
    }
  });
  const pages = Object.entries(pageAgg).map(([path, a]) => {
    const d = Object.values(a.dwell).filter((ms) => ms > 0 && ms < 2 * 3600 * 1000); // ignore tabs left open for hours
    return { path, views: a.views, visitors: a.vids.size, last: a.last, avgSeconds: d.length ? Math.round(d.reduce((x, y) => x + y, 0) / d.length / 1000) : null, times: a.times.sort((x, y) => x - y) };
  });

  const geoPoints = Object.values(byIp).map((g) => { const gg = geo[g.ip]; return gg && gg.lat != null && gg.lon != null ? { lat: gg.lat, lon: gg.lon, city: gg.city, region: gg.region, cc: gg.cc, events: g.visits } : null; }).filter(Boolean);

  const crawlers = TARGET_ENGINES.map((eng) => {
    let n = 0, first = null, last = null;
    for (const e of allEvents) if (e.ua && eng.re.test(e.ua)) { n++; if (!first || e.ts < first) first = e.ts; if (!last || e.ts > last) last = e.ts; }
    return { key: eng.key, name: eng.name, kind: eng.kind, seen: n > 0, count: n, first, last };
  });
  const crawlerSummary = { total: TARGET_ENGINES.length, seen: crawlers.filter((c) => c.seen).length, aiSeen: crawlers.filter((c) => c.kind === 'ai' && c.seen).length, aiTotal: TARGET_ENGINES.filter((e) => e.kind === 'ai').length };

  const devPeople = { mobile: 0, tablet: 0, desktop: 0 }, devViews = { mobile: 0, tablet: 0, desktop: 0 }, personDevice = {};
  events.forEach((e) => { const d = deviceOf(e.ua); if (e.event === 'pageview') devViews[d]++; personDevice[e.vid || 'ip:' + (e.ip || 'unknown')] = d; });
  Object.values(personDevice).forEach((d) => devPeople[d]++);

  return {
    ok: true, geo, botsIncluded: includeBots, selfIncluded: includeSelf,
    botStats: { hiddenIps: [...ipSet].filter((ip) => botIps.has(ip) && ip !== 'unknown').length, hiddenEvents: visitorEvents.filter(isBotEvent).length, hiddenPageviews: visitorEvents.filter((e) => e.event === 'pageview' && isBotEvent(e)).length },
    selfStats: { hiddenIps: ownerIps.size, hiddenEvents: visitorEvents.filter(isOwnEvent).length, hiddenPageviews: visitorEvents.filter((e) => e.event === 'pageview' && isOwnEvent(e)).length },
    summary: { totalEvents: events.length, uniqueIps: Object.keys(byIp).length, pageviews: events.filter((e) => e.event === 'pageview').length, leads: leads.length },
    sectionCounts, devices: { people: devPeople, views: devViews }, pageviewTimes, pages, geoPoints, crawlers, crawlerSummary,
    visitors, adminAccess, leads, recent: events.slice(0, 1000).map((e) => ({ ...e, page: pageKey(e.path) })),
    lifetime, windowed: allEvents.length >= MAX_EVENTS, windowSize: MAX_EVENTS,
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method === 'POST') {
    let b = req.body || {};
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
    if (b.action === 'logout') { setCookie(res, '', 0); return res.status(200).json({ ok: true }); }
    if (!PASS() || !db.configured()) return res.status(503).json({ ok: false, error: 'not_configured' });
    if (!loginLimit(db.ipOf(req) || 'x')) { res.setHeader('Retry-After', '900'); return res.status(429).json({ ok: false, error: 'rate_limited', message: 'Too many tries. Please wait 15 minutes and try again.' }); }
    const pw = String(b.password || '').trim();
    if (!pw || !safeEqual(pw, PASS())) { await logAccess(req, false); return res.status(401).json({ ok: false }); }
    setCookie(res, token(), MAX_AGE);
    return res.status(200).json({ ok: true });
  }
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  if (/[?&]view=health\b/.test(req.url || '')) {
    const out = { passwordSet: !!PASS(), supabaseSet: db.configured(), urlLooksRight: /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/i.test((process.env.SUPABASE_URL || '').trim()), keyType: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().startsWith('sb_secret_') ? 'secret' : (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().startsWith('sb_publishable_') ? 'publishable (wrong one)' : (process.env.SUPABASE_SERVICE_ROLE_KEY ? 'legacy' : 'missing') };
    try { await db.count('events'); await db.count('leads'); out.database = 'ok'; } catch (e) { out.database = String(e.message || '').replace(/^supabase /, '').slice(0, 120); }
    return res.status(200).json(out);
  }
  if (!signedIn(req)) return res.status(401).json({ ok: false });
  try {
    if (/[?&]view=seo\b/.test(req.url || '')) return res.status(200).json(await seo.audit());
    return res.status(200).json(await data(req));
  } catch (e) {
    console.error('admin data', e && e.message);
    return res.status(500).json({ ok: false, error: 'database' });
  }
};
