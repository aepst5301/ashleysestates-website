// POST /api/track — one page view / section view / "leave" from /assets/track.js (feeds admin.ashleysestates.com).
// Same event shape as admin.gongrealty.com: { vid, event, section, t, path, ref }.
// The tracker only runs when the visitor allows analytics in the cookie banner.
const db = require('./_db.js');

const perIp = db.memLimiter(150, 10 * 60e3); // 150 events per visitor per 10 minutes, then dropped quietly
const s = (v, n) => (v == null || v === '' ? null : String(v).replace(/[\r\n\t]+/g, ' ').slice(0, n));
const EVENTS = new Set(['pageview', 'section_view', 'leave', 'heartbeat', 'click']);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  if (!db.configured()) return res.status(204).end();
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const event = s(b.event, 40);
  if (!event || !EVENTS.has(event)) return res.status(204).end();
  const ip = db.ipOf(req);
  if (!perIp(ip || 'x')) return res.status(204).end();
  try {
    await db.insert('events', [{
      ip, ua: db.uaOf(req), vid: b.vid === 'admin' ? null : s(b.vid, 80), event, section: s(b.section, 60),
      t: Math.max(0, Math.min(2147483647, Math.round(Number(b.t) || 0))), path: s(b.path, 120), ref: s(b.ref, 200),
    }]);
  } catch { /* never break the visitor's page over tracking */ }
  return res.status(204).end();
};
