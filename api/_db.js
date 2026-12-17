// Shared helpers for the analytics functions (files starting with "_" aren't routes).
// Database = Ashley's own Supabase project, reached over its REST API with the secret key (no npm packages).
// Settings (Vercel environment variables):
//   SUPABASE_URL                 e.g. https://abcd1234.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    the project's secret key (sb_secret_… or the legacy service_role key)
// Tables: supabase/setup.sql (events, leads).

const BASE = () => (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
const KEY = () => (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const configured = () => !!(BASE() && KEY());

function headers(extra) {
  const k = KEY();
  // new-style secret keys go in apikey only; legacy service_role JWTs also go in Authorization
  return { apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: `Bearer ${k}` }), 'Content-Type': 'application/json', ...extra };
}

async function req(path, { method = 'GET', body, prefer, range, timeout = 8000 } = {}) {
  const r = await fetch(`${BASE()}/rest/v1/${path}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(timeout),
    headers: headers({ ...(prefer ? { Prefer: prefer } : {}), ...(range ? { Range: range, 'Range-Unit': 'items' } : {}) }),
  });
  if (!r.ok) throw new Error(`supabase ${method} ${path.split('?')[0]} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r;
}

const insert = async (table, rows) => { await req(table, { method: 'POST', body: rows, prefer: 'return=minimal' }); };

// newest first, up to maxRows, 1000 at a time (the REST API's page size)
async function selectAll(table, cols, maxRows) {
  const out = [];
  for (let from = 0; from < maxRows; from += 1000) {
    const to = Math.min(from + 999, maxRows - 1);
    const r = await req(`${table}?select=${cols}&order=id.desc`, { range: `${from}-${to}`, timeout: 15000 });
    const rows = await r.json();
    if (!rows.length) break;
    out.push(...rows);
    if (rows.length < to - from + 1) break;
  }
  return out;
}

// exact row count for a filter like "vid=neq.admin"
async function count(table, filter) {
  const r = await req(`${table}?select=id${filter ? '&' + filter : ''}`, { prefer: 'count=exact', range: '0-0' });
  const m = /\/(\d+)$/.exec(r.headers.get('content-range') || '');
  return m ? Number(m[1]) : undefined;
}

const ipOf = (r) => String(r.headers['x-forwarded-for'] || '').split(',')[0].trim().replace(/^::ffff:/, '');
const uaOf = (r) => String(r.headers['user-agent'] || '').slice(0, 300);

// per-instance limiter: max hits per key per window
function memLimiter(max, windowMs) {
  const seen = new Map();
  return (key) => {
    const now = Date.now(), list = (seen.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) { seen.set(key, list); return false; }
    list.push(now); seen.set(key, list);
    if (seen.size > 5000) seen.clear();
    return true;
  };
}

// a form submission, counted on the dashboard (type only: no names, emails or answers are stored)
async function logLead(r, type) {
  if (!configured()) return;
  try { await insert('leads', [{ ip: ipOf(r), ua: uaOf(r), vid: null, type: String(type).slice(0, 40), fields: null }]); } catch { /* best-effort */ }
}

module.exports = { configured, insert, selectAll, count, ipOf, uaOf, memLimiter, logLead };
