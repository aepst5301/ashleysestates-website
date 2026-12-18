// On-page SEO audit for ashleysestates.com (the "SEO audit" card on admin.ashleysestates.com).
// Fetches each public page server-side and scores the basics: title, meta description, canonical, viewport,
// Open Graph, Twitter card, JSON-LD, one H1, html lang, robots/noindex and image alt text.
// Same checks as admin.gongrealty.com. Free, no third-party service.

const ORIGIN = 'https://www.ashleysestates.com';
const PAGES = [
  { path: '/', title: 'Homepage' },
  { path: '/timeline', title: 'Purchasing Timeline' },
  { path: '/requirements', title: 'Buying Requirements' },
  { path: '/financial-statement', title: 'Co-op · REBNY Financial Statement' },
  { path: '/buyer-bio', title: 'Co-op · Buyer Bio' },
  { path: '/offer-form', title: 'Condo · Submit Offer Form' },
  { path: '/monthly-payment', title: 'Monthly Payment Calculator' },
  { path: '/closing-costs', title: 'Closing Cost Calculator' },
  { path: '/partners', title: 'Preferred Partners' },
  { path: '/privacy', title: 'Privacy Policy' },
];

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—').trim();
function attrs(tag) {
  const out = {}, re = /([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g; let m;
  while ((m = re.exec(tag))) out[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? '';
  return out;
}
const allTags = (html, name) => (html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) || []).map(attrs);
function metaContent(metas, key, val) {
  const t = metas.find((a) => (a[key] || '').toLowerCase() === val.toLowerCase());
  return t && t.content != null ? decode(t.content) : null;
}

async function fetchPage(path) {
  try {
    const r = await fetch(ORIGIN + path, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'AshleysEstatesSEOAudit/1.0 (+admin)', Accept: 'text/html' } });
    return { status: r.status, html: await r.text(), finalUrl: r.url || ORIGIN + path };
  } catch (e) { return { status: 0, html: '', finalUrl: ORIGIN + path, error: (e && e.message) || 'fetch failed' }; }
}

function auditHtml(res) {
  const checks = [], html = res.html;
  if (res.status !== 200 || !html) {
    checks.push({ label: 'Page loads', status: 'fail', detail: res.error ? 'Could not fetch: ' + res.error : 'HTTP ' + res.status });
    return { checks, title: '', score: 0 };
  }
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [html])[0];
  const metas = allTags(head, 'meta'), links = allTags(head, 'link');

  const titleRaw = (head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  const title = titleRaw ? decode(titleRaw) : '';
  if (!title) checks.push({ label: 'Title tag', status: 'fail', detail: 'No <title>.' });
  else if (title.length < 15) checks.push({ label: 'Title tag', status: 'warn', detail: `Short (${title.length} chars): “${title}”` });
  else if (title.length > 65) checks.push({ label: 'Title tag', status: 'warn', detail: `Long (${title.length} chars) — may be cut off in results.` });
  else checks.push({ label: 'Title tag', status: 'pass', detail: `${title.length} chars: “${title}”` });

  const desc = metaContent(metas, 'name', 'description');
  if (!desc) checks.push({ label: 'Meta description', status: 'fail', detail: 'Missing — search engines invent one.' });
  else if (desc.length < 50) checks.push({ label: 'Meta description', status: 'warn', detail: `Short (${desc.length} chars).` });
  else if (desc.length > 165) checks.push({ label: 'Meta description', status: 'warn', detail: `Long (${desc.length} chars) — may be truncated.` });
  else checks.push({ label: 'Meta description', status: 'pass', detail: `${desc.length} chars.` });

  const canonical = links.find((l) => (l.rel || '').toLowerCase() === 'canonical');
  checks.push(canonical ? { label: 'Canonical URL', status: 'pass', detail: canonical.href || '' } : { label: 'Canonical URL', status: 'warn', detail: 'No <link rel=canonical>.' });

  checks.push(metaContent(metas, 'name', 'viewport') ? { label: 'Mobile viewport', status: 'pass', detail: 'Set.' } : { label: 'Mobile viewport', status: 'fail', detail: 'No viewport meta — bad on phones.' });

  const robots = (metaContent(metas, 'name', 'robots') || '').toLowerCase();
  checks.push(/noindex/.test(robots) ? { label: 'Indexable', status: 'warn', detail: `robots = “${robots}” — this page is hidden from Google.` } : { label: 'Indexable', status: 'pass', detail: robots ? `robots = “${robots}”` : 'Allowed.' });

  const h1s = html.match(/<h1\b[^>]*>/gi) || [];
  if (!h1s.length) checks.push({ label: 'One H1 heading', status: 'warn', detail: 'No <h1> found.' });
  else if (h1s.length > 1) checks.push({ label: 'One H1 heading', status: 'warn', detail: `${h1s.length} H1s — should usually be one.` });
  else checks.push({ label: 'One H1 heading', status: 'pass', detail: 'Exactly one.' });

  const ogTitle = metaContent(metas, 'property', 'og:title'), ogDesc = metaContent(metas, 'property', 'og:description'), ogImage = metaContent(metas, 'property', 'og:image');
  const ogMiss = [!ogTitle && 'og:title', !ogDesc && 'og:description', !ogImage && 'og:image'].filter(Boolean);
  if (!ogMiss.length) checks.push({ label: 'Social preview (Open Graph)', status: 'pass', detail: 'Title, description and image set.' });
  else checks.push({ label: 'Social preview (Open Graph)', status: 'warn', detail: 'Missing ' + ogMiss.join(', ') + (ogImage ? '.' : ' — link previews look bare.') });

  const tw = metaContent(metas, 'name', 'twitter:card');
  checks.push(tw ? { label: 'Twitter/X card', status: 'pass', detail: tw } : { label: 'Twitter/X card', status: 'warn', detail: 'No twitter:card meta.' });

  const ld = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  const types = new Set();
  ld.forEach((block) => (block.replace(/<[^>]*>/g, '').match(/"@type"\s*:\s*"([^"]+)"/g) || []).forEach((t) => { const mm = t.match(/"([^"]+)"\s*$/); if (mm) types.add(mm[1]); }));
  const ldTypes = [...types].join(', ');
  checks.push(ld.length ? { label: 'Structured data (JSON-LD)', status: 'pass', detail: ldTypes ? `${ld.length} block(s): ${ldTypes}` : `${ld.length} block(s).` } : { label: 'Structured data (JSON-LD)', status: 'warn', detail: 'None — helps rich results.' });

  const lang = attrs((html.match(/<html\b[^>]*>/i) || [])[0] || '').lang;
  checks.push(lang ? { label: 'Language set', status: 'pass', detail: `lang="${lang}"` } : { label: 'Language set', status: 'warn', detail: 'No lang on <html>.' });

  const imgs = allTags(html, 'img'), noAlt = imgs.filter((a) => a.alt == null || a.alt.trim() === '').length;
  if (!imgs.length) checks.push({ label: 'Image alt text', status: 'pass', detail: 'No <img> tags.' });
  else if (!noAlt) checks.push({ label: 'Image alt text', status: 'pass', detail: `All ${imgs.length} images have alt text.` });
  else checks.push({ label: 'Image alt text', status: 'warn', detail: `${noAlt} of ${imgs.length} images missing alt text.` });

  const weight = { pass: 1, warn: 0.5, fail: 0 };
  return { checks, title, score: Math.round((checks.reduce((s, c) => s + weight[c.status], 0) / checks.length) * 100) };
}

async function audit(only) {
  const list = only ? PAGES.filter((p) => p.path === only) : PAGES;
  const pages = await Promise.all(list.map(async (p) => {
    const res = await fetchPage(p.path), a = auditHtml(res);
    const n = (st) => a.checks.filter((c) => c.status === st).length;
    return { path: p.path, label: p.title, url: res.finalUrl, httpStatus: res.status, pageTitle: a.title, score: a.score, checks: a.checks, counts: { pass: n('pass'), warn: n('warn'), fail: n('fail') } };
  }));
  const avgScore = pages.length ? Math.round(pages.reduce((s, r) => s + r.score, 0) / pages.length) : 0;
  return { ok: true, origin: ORIGIN, generatedAt: new Date().toISOString(), avgScore, pages };
}

module.exports = { audit };
