export async function onRequest({ request, env }) {
  const reply = (data, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
  const googleUrl = env.INSCRIPTIONS_GOOGLE_URL?.trim();
  const open = env.INSCRIPTIONS_OUVERTES?.trim() === 'true' &&
    /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(googleUrl || '') &&
    Boolean(env.INSCRIPTIONS_SECRET);
  if (request.method === 'GET') return reply({ open });
  if (request.method !== 'POST') return reply({ ok: false }, 405);
  if (!open) return reply({ ok: false }, 503);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({ ok: false }, 403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({ ok: false }, 415);

  try {
    const body = await request.text();
    if (body.length > 20000) return reply({ ok: false }, 413);
    let registration;
    try {
      registration = JSON.parse(body);
    } catch {
      return reply({ ok: false }, 400);
    }
    const upstream = await fetch(googleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.INSCRIPTIONS_SECRET, registration }),
      signal: AbortSignal.timeout(20000)
    });
    if (!upstream.ok) return reply({ ok: false }, 502);
    const result = await upstream.json();
    if (result.ok === true) return reply({ ok: true });
    return reply({ ok: false }, result.invalid ? 400 : 502);
  } catch {
    return reply({ ok: false }, 502);
  }
}
