// "Share with Ashley" for ashleysestates.com/coop/step-1 (REBNY financial statement)
// and /condo/step-1 (condo Submit Offer Form).
// The forms keep answers on the client's device; this route is the one opt-in exception.
//   POST { form?: "condo", data, files?: { base, pdf(base64), xlsx(base64) } }
//     emails Ashley through Resend with the filled PDF + Excel copy attached. Nothing is stored.
//   GET -> 404 (no saved links on this site)
// Settings (Vercel env): RESEND_API_KEY (required), SHARE_TO (default a.epstein@casa-blanca.com),
//   SHARE_FROM (default "ashleysestates.com <onboarding@resend.dev>": Resend's shared sender, no DNS needed; it can only deliver to the Resend account owner, a.epstein@casa-blanca.com).
const TO = () => (process.env.SHARE_TO || 'a.epstein@casa-blanca.com').trim();
const FROM = () => (process.env.SHARE_FROM || 'ashleysestates.com <onboarding@resend.dev>').trim();
const MAX_DATA = 1_500_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// per-instance limiter: 5 shares per visitor per hour
const seen = new Map();
function allow(ip) {
  const now = Date.now(), list = (seen.get(ip) || []).filter((t) => now - t < 3600e3);
  if (list.length >= 5) { seen.set(ip, list); return false; }
  list.push(now); seen.set(ip, list); return true;
}
const ipOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, max) => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);

function attachments(f, fallback) {
  if (!f || typeof f !== 'object') return [];
  const name = String(f.base || '').replace(/[\\/:*?"<>|#\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150) || fallback;
  const out = [];
  const add = (b64, magic, filename) => {
    if (typeof b64 !== 'string') return;
    const buf = Buffer.from(b64, 'base64');
    if (buf.subarray(0, magic.length).toString('latin1') === magic) out.push({ filename, content: b64 });
  };
  add(f.pdf, '%PDF', `${name}.pdf`);
  add(f.xlsx, 'PK', `${name} (saved answers).xlsx`);
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(404).json({ ok: false, error: 'not-found' });
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Use POST.' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const data = b.data;
  if (!data || typeof data !== 'object') return res.status(400).json({ ok: false, error: 'no-data' });
  if (JSON.stringify(data).length > MAX_DATA) return res.status(413).json({ ok: false, error: 'too-large' });
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return res.status(503).json({ ok: false, error: 'not_configured' });
  if (!allow(ipOf(req))) return res.status(429).json({ ok: false, error: 'rate-limited' });

  const condo = b.form === 'condo';
  let name, address, email;
  if (condo) {
    const b1 = data.b1 || {}, b2 = data.b2 || {}, d = data.deal || {};
    name = [clean(b1.name, 80), data.hasB2 ? clean(b2.name, 80) : ''].filter(Boolean).join(' & ');
    address = [clean(d.property, 120), clean(d.apt, 20)].filter(Boolean).join(' #');
    email = clean(b1.email, 200).toLowerCase();
  } else {
    const app = data.app || {}, co = data.co || {};
    name = [clean(app.name, 80), data.hasCo ? clean(co.name, 80) : ''].filter(Boolean).join(' & ');
    address = clean((data.deal || {}).address, 160);
    email = clean(app.email, 200).toLowerCase();
  }
  name = name || 'A client';
  const kind = condo ? 'Submit Offer Form' : 'REBNY Financial Statement';
  const files = attachments(b.files, kind);
  const now = new Date();
  const when = now.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' });
  const okEmail = EMAIL_RE.test(email);
  const row = (k, v) => `<tr><td style="border-bottom:1px solid #eee;color:#666;width:130px">${k}</td><td style="border-bottom:1px solid #eee">${v}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111;line-height:1.55;max-width:560px">
<p style="margin:0 0 6px;color:#666;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:12px">${condo ? 'Condo offer' : 'Co-op offer'} · ${kind}</p>
<p style="margin:0 0 14px;font-size:22px;line-height:1.25"><b>${esc(name)} shared their ${condo ? 'offer form' : 'financial statement'}</b></p>
<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;margin:0 0 18px">
${address ? row('Apartment', esc(address)) : ''}${okEmail ? row('Email', `<a href="mailto:${esc(email)}">${esc(email)}</a>`) : ''}${row('Received', when + ' ET')}</table>
<p style="margin:0 0 6px;color:#666;font-size:13px">${files.length ? `Attached: ${files.map((f) => (f.filename.endsWith('.pdf') ? 'the filled PDF' : 'the Excel copy of their answers')).join(' and ')}. To edit, open the Excel file on the form page with Open saved.` : 'The files were too large to attach. Ask them to use Save a copy and email it to you.'}</p>
<p style="margin:0;color:#666;font-size:13px">Don't forward this: it shows their finances.${okEmail ? ` Reply to this email to answer ${esc(name)} directly.` : ''}</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM(), to: [TO()], ...(okEmail ? { reply_to: email } : {}), subject: `New ${condo ? 'condo offer form' : 'REBNY statement'} from ${name}${address ? ` · ${address}` : ''}`, html, attachments: files }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
  } catch (e) {
    console.error('share email failed', e.message);
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
  await require('./_db.js').logLead(req, condo ? 'condo_offer_form' : 'rebny_statement'); // counted on admin.ashleysestates.com (type only)
  return res.status(200).json({ ok: true, id: '', key: '', updated: false, sharedAt: now.toISOString(), expiresAt: null, emailed: true, attached: files.length > 0, saved: false });
};
