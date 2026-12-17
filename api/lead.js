// Contact forms on the homepage (free home valuation + early access / listing inquiry).
//   POST { kind: "valuation" | "early", name, email, phone, address?, listing?, reason?, heard?, message?, consent, hp? }
//     emails Ashley through Resend. Nothing is stored.
// Settings (Vercel env): RESEND_API_KEY (required), SHARE_TO (default a.epstein@casa-blanca.com),
//   SHARE_FROM (default "ashleysestates.com <onboarding@resend.dev>": Resend's shared sender, no DNS needed; it can only deliver to the Resend account owner, a.epstein@casa-blanca.com). Same settings as coop-share.js.
const TO = () => (process.env.SHARE_TO || 'a.epstein@casa-blanca.com').trim();
const FROM = () => (process.env.SHARE_FROM || 'ashleysestates.com <onboarding@resend.dev>').trim();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// per-instance limiter: 6 sends per visitor per hour
const seen = new Map();
function allow(ip) {
  const now = Date.now(), list = (seen.get(ip) || []).filter((t) => now - t < 3600e3);
  if (list.length >= 6) { seen.set(ip, list); return false; }
  list.push(now); seen.set(ip, list); return true;
}
const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, max) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Use POST.' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b.hp) return res.status(200).json({ ok: true }); // bot trap
  const kind = b.kind === 'valuation' ? 'valuation' : 'early';
  const name = clean(b.name, 100), email = clean(b.email, 200).toLowerCase();
  let pd = String(b.phone == null ? '' : b.phone).replace(/\D/g, ''); if (pd.length === 11 && pd[0] === '1') pd = pd.slice(1);
  const phoneOk = /^[2-9]\d{2}[2-9]\d{6}$/.test(pd) && !/^(\d)\1{9}$/.test(pd); // US 10 digits with area code
  const phone = phoneOk ? `(${pd.slice(0, 3)}) ${pd.slice(3, 6)}-${pd.slice(6)}` : '';
  const address = clean(b.address, 200), listing = clean(b.listing, 200);
  const reason = clean(b.reason, 80), heard = clean(b.heard, 80);
  const message = String(b.message == null ? '' : b.message).replace(/\r\n?/g, '\n').trim().slice(0, 2000);
  if (!name || !EMAIL_RE.test(email) || !phoneOk) return res.status(400).json({ ok: false, error: 'invalid' });
  if (kind === 'valuation' && !address) return res.status(400).json({ ok: false, error: 'no-address' });
  if (!b.consent) return res.status(400).json({ ok: false, error: 'no-consent' });
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return res.status(503).json({ ok: false, error: 'not_configured' });
  if (!allow(ipOf(req))) return res.status(429).json({ ok: false, error: 'rate-limited' });

  const when = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' });
  const label = kind === 'valuation' ? 'Home valuation request' : listing ? 'Listing inquiry' : 'Early access to new listings';
  const subject = kind === 'valuation' ? `Home valuation: ${address} · ${name}` : listing ? `Inquiry: ${listing} · ${name}` : `Early access sign-up · ${name}`;
  const tel = '+1' + pd;
  const row = (k, v) => `<tr><td style="border-bottom:1px solid #eee;color:#666;width:110px">${k}</td><td style="border-bottom:1px solid #eee">${v}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111;line-height:1.55;max-width:560px">
<p style="margin:0 0 6px;color:#666;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:12px">ashleysestates.com · ${esc(label)}</p>
<p style="margin:0 0 14px;font-size:22px;line-height:1.25"><b>${esc(name)}</b></p>
<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;margin:0 0 18px">
${address ? row('Home', esc(address)) : ''}${listing ? row('Listing', esc(listing)) : ''}${reason ? row('Reason', esc(reason)) : ''}${heard ? row('Heard via', esc(heard)) : ''}${message ? row('Message', esc(message).replace(/\n/g, '<br>')) : ''}${row('Phone', `<a href="tel:${esc(tel)}">${esc(phone)}</a>`)}${row('Email', `<a href="mailto:${esc(email)}">${esc(email)}</a>`)}${row('Consent', 'Agreed to be contacted by call, email and text')}${row('Received', when + ' ET')}</table>
<p style="margin:0;color:#666;font-size:13px">Reply to this email to answer ${esc(name)} directly.</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM(), to: [TO()], reply_to: email, subject, html }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
  } catch (e) {
    console.error('lead email failed', e.message);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
  await require('./_db.js').logLead(req, kind === 'valuation' ? 'valuation' : listing ? 'listing_inquiry' : 'contact'); // counted on admin.ashleysestates.com (type only)
  return res.status(200).json({ ok: true });
};
